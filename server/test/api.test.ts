import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Activity, ProfileSnapshot } from '../../shared/social.ts';
import { daysAgo, startServer, today } from './helpers.ts';

const { baseUrl, client, register } = await startServer();

const snapshot: ProfileSnapshot = {
  day: today(),
  companion: { species: 'cat', name: 'Mochi', stage: 2, mood: 'happy' },
  room: [{ itemId: 'plant', x: 1, y: 2 }],
  clutter: 0,
  streak: 3,
  longestStreak: 10,
  level: 4,
  todayPoints: 12,
  dailyGoal: 20,
};

async function groupOf(...names: string[]) {
  const [owner, ...others] = await Promise.all(names.map(register));
  const { body: group } = await owner.api.call('POST', '/groups', { name: 'Friends' });
  for (const other of others) await other.api.call('POST', '/groups/join', group);
  return { group, users: [owner, ...others] };
}

test('health', async () => {
  assert.deepEqual((await client().call('GET', '/health')).body, { ok: true });
});

test('register validates and trims the display name', async () => {
  const created = await client().call('POST', '/users', { displayName: '  Eric  ' });
  assert.equal(created.status, 201);
  assert.match(created.body.token, /^[A-Za-z0-9_-]{43}$/);
  assert.match(created.body.recoveryCode, /^([A-HJKMNP-Z2-9]{4}-){3}[A-HJKMNP-Z2-9]{4}$/);
  assert.equal((await client().call('POST', '/users', { displayName: '   ' })).status, 400);
  assert.equal(
    (await client().call('POST', '/users', { displayName: 'x'.repeat(31) })).status,
    400,
  );
});

test('requests without a valid token are rejected', async () => {
  assert.equal((await client().call('GET', '/groups')).status, 401);
  assert.equal((await client('nope').call('GET', '/groups')).status, 401);
});

test('recover rotates the token', async () => {
  const user = await register('Ana');
  const recovered = await client().call('POST', '/users/recover', {
    recoveryCode: user.recoveryCode.toLowerCase().replaceAll('-', ' '),
  });
  assert.equal(recovered.status, 200);
  assert.deepEqual(
    { userId: recovered.body.userId, displayName: recovered.body.displayName },
    { userId: user.userId, displayName: 'Ana' },
  );
  assert.notEqual(recovered.body.token, user.token);
  assert.equal((await user.api.call('GET', '/groups')).status, 401);
  assert.equal((await client(recovered.body.token).call('GET', '/groups')).status, 200);
  const wrong = await client().call('POST', '/users/recover', {
    recoveryCode: 'AAAA-AAAA-AAAA-AAAA',
  });
  assert.equal(wrong.status, 404);
});

test('PATCH /me renames the user', async () => {
  const user = await register('Old');
  assert.equal((await user.api.call('PATCH', '/me', { displayName: 'New' })).status, 204);
  assert.equal((await user.api.call('GET', `/users/${user.userId}`)).body.displayName, 'New');
});

test('create, join (case-insensitive), list and leave groups', async () => {
  const [a, b, outsider] = await Promise.all(['A', 'B', 'Out'].map(register));
  const created = await a.api.call('POST', '/groups', { name: ' Crew ' });
  assert.equal(created.status, 201);
  assert.equal(created.body.name, 'Crew');
  assert.match(created.body.inviteCode, /^[A-HJKMNP-Z2-9]{6}$/);
  assert.equal(created.body.memberCount, 1);
  assert.equal((await a.api.call('POST', '/groups', { name: 'x'.repeat(41) })).status, 400);

  const joined = await b.api.call('POST', '/groups/join', {
    inviteCode: ` ${created.body.inviteCode.toLowerCase()} `,
  });
  assert.equal(joined.status, 200);
  assert.equal(joined.body.id, created.body.id);
  assert.equal(joined.body.memberCount, 2);
  const again = await b.api.call('POST', '/groups/join', { inviteCode: created.body.inviteCode });
  assert.equal(again.body.memberCount, 2);
  assert.equal((await b.api.call('POST', '/groups/join', { inviteCode: 'ZZZZZZ' })).status, 404);

  const second = await b.api.call('POST', '/groups', { name: 'Other' });
  const list = await b.api.call('GET', '/groups');
  assert.deepEqual(
    list.body.map((g: { id: string }) => g.id),
    [created.body.id, second.body.id],
  );

  const detail = await a.api.call('GET', `/groups/${created.body.id}`);
  assert.deepEqual(
    detail.body.members.map((m: { displayName: string }) => m.displayName),
    ['A', 'B'],
  );
  assert.equal((await outsider.api.call('GET', `/groups/${created.body.id}`)).status, 404);
  assert.equal((await outsider.api.call('GET', `/groups/${created.body.id}/feed`)).status, 404);

  assert.equal((await b.api.call('DELETE', `/groups/${created.body.id}/members/me`)).status, 204);
  assert.equal((await b.api.call('GET', `/groups/${created.body.id}`)).status, 404);
  assert.equal((await a.api.call('GET', `/groups/${created.body.id}`)).body.group.memberCount, 1);

  await a.api.call('DELETE', `/groups/${created.body.id}/members/me`);
  const rejoin = await outsider.api.call('POST', '/groups/join', {
    inviteCode: created.body.inviteCode,
  });
  assert.equal(rejoin.status, 404, 'the group is gone once empty');
});

test('snapshots are only visible to people sharing a group', async () => {
  const { group, users } = await groupOf('Me', 'Friend');
  const [me, friend] = users;
  const outsider = await register('Stranger');

  assert.equal((await friend.api.call('GET', `/users/${me.userId}`)).body.snapshot, null);
  assert.equal((await me.api.call('PUT', '/me/snapshot', snapshot)).status, 204);
  const seen = await friend.api.call('GET', `/users/${me.userId}`);
  assert.deepEqual(seen.body.snapshot, snapshot);
  assert.ok(seen.body.snapshotUpdatedAt);
  assert.equal(seen.body.token, undefined);

  const detail = await friend.api.call('GET', `/groups/${group.id}`);
  assert.deepEqual(detail.body.members[0].snapshot, snapshot);
  assert.equal((await outsider.api.call('GET', `/users/${me.userId}`)).status, 404);

  const tooBig = { ...snapshot, room: Array(101).fill({ itemId: 'x', x: 0, y: 0 }) };
  assert.equal((await me.api.call('PUT', '/me/snapshot', tooBig)).status, 400);
  assert.equal(
    (await me.api.call('PUT', '/me/snapshot', { ...snapshot, day: 'today' })).status,
    400,
  );
});

test('replacing activity keeps cheers on kept entries and drops removed ones', async () => {
  const { group, users } = await groupOf('Doer', 'Fan');
  const [doer, fan] = users;
  const old = { clientId: 'task:old', kind: 'task', day: daysAgo(3), category: 'Home' };
  const kept = { clientId: 'task:1', kind: 'task', day: today(), category: 'Home', effort: 'S' };
  const dropped = { clientId: 'task:2', kind: 'task', day: today(), title: 'Dishes' };
  await doer.api.call('PUT', '/me/activity', { since: daysAgo(3), activities: [old] });
  const put = await doer.api.call('PUT', '/me/activity', {
    since: today(),
    activities: [kept, dropped],
  });
  assert.equal(put.status, 204);

  const feed: Activity[] = (await fan.api.call('GET', `/groups/${group.id}/feed`)).body;
  const byClientId = (id: string) => feed.find((a) => a.clientId === id)!;
  for (const activity of [byClientId('task:1'), byClientId('task:2')]) {
    assert.equal((await fan.api.call('PUT', `/activity/${activity.id}/cheer`)).status, 204);
  }

  await doer.api.call('PUT', '/me/activity', {
    since: today(),
    activities: [{ ...kept, effort: 'L' }],
  });
  const after: Activity[] = (await fan.api.call('GET', `/groups/${group.id}/feed`)).body;
  assert.deepEqual(
    after.map((a) => a.clientId),
    ['task:1', 'task:old'],
  );
  assert.equal(after[0].id, byClientId('task:1').id);
  assert.equal(after[0].effort, 'L');
  assert.equal(after[0].cheerCount, 1);
  assert.equal(
    (await fan.api.call('PUT', `/activity/${byClientId('task:2').id}/cheer`)).status,
    404,
  );
});

test('feed is newest first with cheer counts and flags', async () => {
  const { group, users } = await groupOf('One', 'Two', 'Three');
  const [one, two, three] = users;
  await one.api.call('PUT', '/me/activity', {
    since: daysAgo(10),
    activities: [
      { clientId: 'goal:old', kind: 'goal', day: daysAgo(9) },
      { clientId: 'goal:a', kind: 'goal', day: daysAgo(1) },
    ],
  });
  await two.api.call('PUT', '/me/activity', {
    since: today(),
    activities: [{ clientId: 'level:5', kind: 'level', day: today(), level: 5 }],
  });
  await two.api.call('PUT', '/me/activity', {
    since: today(),
    activities: [
      { clientId: 'level:5', kind: 'level', day: today(), level: 5 },
      { clientId: 'trophy:x', kind: 'trophy', day: today(), itemId: 'trophy-30' },
    ],
  });

  let feed: Activity[] = (await three.api.call('GET', `/groups/${group.id}/feed`)).body;
  assert.deepEqual(
    feed.map((a) => [a.clientId, a.displayName]),
    [
      ['trophy:x', 'Two'],
      ['level:5', 'Two'],
      ['goal:a', 'One'],
    ],
  );
  assert.equal(feed[1].level, 5);
  assert.equal('title' in feed[1], false);

  const levelId = feed[1].id;
  await three.api.call('PUT', `/activity/${levelId}/cheer`);
  await three.api.call('PUT', `/activity/${levelId}/cheer`);
  await one.api.call('PUT', `/activity/${levelId}/cheer`);
  feed = (await three.api.call('GET', `/groups/${group.id}/feed`)).body;
  assert.equal(feed[1].cheerCount, 2);
  assert.equal(feed[1].cheeredByMe, true);
  assert.equal(feed[0].cheeredByMe, false);
  feed = (await two.api.call('GET', `/groups/${group.id}/feed`)).body;
  assert.equal(feed[1].cheeredByMe, false);

  assert.equal((await three.api.call('DELETE', `/activity/${levelId}/cheer`)).status, 204);
  feed = (await three.api.call('GET', `/groups/${group.id}/feed`)).body;
  assert.equal(feed[1].cheerCount, 1);
  assert.equal(feed[1].cheeredByMe, false);
  assert.equal((await two.api.call('PUT', `/activity/${levelId}/cheer`)).status, 400);
});

test('cannot cheer activity outside your groups', async () => {
  const { group, users } = await groupOf('Owner');
  const outsider = await register('Outsider');
  await users[0].api.call('PUT', '/me/activity', {
    since: today(),
    activities: [{ clientId: 'task:1', kind: 'task', day: today() }],
  });
  const [activity] = (await users[0].api.call('GET', `/groups/${group.id}/feed`)).body;
  assert.equal((await outsider.api.call('PUT', `/activity/${activity.id}/cheer`)).status, 404);
  assert.equal((await outsider.api.call('PUT', '/activity/missing/cheer')).status, 404);
});

test('activity requests are capped at 200 entries', async () => {
  const user = await register('Busy');
  const activities = Array.from({ length: 201 }, (_, i) => ({
    clientId: `task:${i}`,
    kind: 'task',
    day: today(),
  }));
  const res = await user.api.call('PUT', '/me/activity', { since: today(), activities });
  assert.equal(res.status, 400);
});

test('unknown routes and bad JSON return an ApiError', async () => {
  const missing = await client().call('GET', '/nope');
  assert.deepEqual(missing, { status: 404, body: { error: 'Not found' } });
  const badJson = await fetch(`${baseUrl}/users`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{',
  });
  assert.equal(badJson.status, 400);
  assert.equal(typeof (await badJson.json()).error, 'string');
});

test('invite links: asset links for Android and a fallback page', async () => {
  const assetLinks = await (await fetch(`${baseUrl}/.well-known/assetlinks.json`)).json();
  assert.equal(assetLinks[0].target.package_name, 'com.dostuff.app');
  assert.equal(assetLinks[0].target.sha256_cert_fingerprints[0].length, 95);

  const page = await fetch(`${baseUrl}/join/ab<c12x9`);
  assert.match(page.headers.get('content-type') ?? '', /text\/html/);
  const html = await page.text();
  assert.match(html, /dostuff:\/\/join\/ABC12X/);
  assert.doesNotMatch(html, /<c/);
});
