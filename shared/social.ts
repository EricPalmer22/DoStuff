/**
 * The contract between the app and the social server. Both sides import these types, so a
 * change here shows up as a type error wherever it matters.
 *
 * Every request except POST /users and POST /users/recover sends `Authorization: Bearer <token>`.
 * Errors come back as a non-2xx status with an `ApiError` body.
 */

export type DayKey = string;

export interface ApiError {
  error: string;
}

// Accounts

/** POST /users */
export interface RegisterRequest {
  displayName: string;
}
export interface RegisterResponse {
  userId: string;
  token: string;
  /** Shown to the user once, so they can move to a new phone. */
  recoveryCode: string;
}

/** POST /users/recover: issues a new token for the account and invalidates the old one. */
export interface RecoverRequest {
  recoveryCode: string;
}
export interface RecoverResponse {
  userId: string;
  token: string;
  displayName: string;
}

/** PATCH /me */
export interface UpdateMeRequest {
  displayName: string;
}

// What friends can see

export interface PlacedItem {
  itemId: string;
  x: number;
  y: number;
}

/** Room style ids for the wallpaper, floor and rug. */
export interface RoomLook {
  wall: string;
  floor: string;
  rug: string;
}

/** PUT /me/snapshot: replaces the user's public profile. */
export interface ProfileSnapshot {
  /** The day the snapshot describes, so viewers can tell when it's stale. */
  day: DayKey;
  companion: { species: string; name: string; stage: number; mood: string } | null;
  room: PlacedItem[];
  /** Missing from apps older than room styles. */
  look?: RoomLook;
  /** Pieces of clutter from overdue chores. */
  clutter: number;
  streak: number;
  longestStreak: number;
  level: number;
  todayPoints: number;
  dailyGoal: number;
}

export type ActivityKind = 'task' | 'goal' | 'level' | 'trophy';

export interface ActivityInput {
  /** Stable id from the app, such as "task:42" or "goal:2026-12-28". Unique per user. */
  clientId: string;
  kind: ActivityKind;
  day: DayKey;
  /** For tasks: the category name, the title only if the user shares titles, and the effort. */
  category?: string;
  title?: string;
  effort?: string;
  /** For levels: the new level. For trophies: the catalog item id. */
  level?: number;
  itemId?: string;
}

/**
 * PUT /me/activity: replaces the user's activity on and after `since` with `activities`.
 * Entries whose clientId already exists keep their server id and cheers, so re-sending the same
 * list changes nothing, and an entry left out (an undone task) is removed.
 */
export interface ReplaceActivityRequest {
  since: DayKey;
  activities: ActivityInput[];
}

// Groups

export interface Group {
  id: string;
  name: string;
  /** Six characters, shareable. Anyone with it can join. */
  inviteCode: string;
  memberCount: number;
}

/** POST /groups → Group */
export interface CreateGroupRequest {
  name: string;
}

/** POST /groups/join → Group. Joining a group you're already in just returns it. */
export interface JoinGroupRequest {
  inviteCode: string;
}

/** GET /groups → Group[] (the groups the caller is in) */

export interface Member {
  userId: string;
  displayName: string;
  /** Null until that member's app has published one. */
  snapshot: ProfileSnapshot | null;
  snapshotUpdatedAt: string | null;
}

/** GET /groups/:id → GroupDetail (members only; 404 otherwise) */
export interface GroupDetail {
  group: Group;
  members: Member[];
}

/** DELETE /groups/:id/members/me: leave. The group is deleted when its last member leaves. */

export interface Activity extends ActivityInput {
  id: string;
  userId: string;
  displayName: string;
  createdAt: string;
  cheerCount: number;
  cheeredByMe: boolean;
}

/** GET /groups/:id/feed → Activity[]: the members' activity from the last 7 days, newest first. */

/** GET /users/:id → Member, only if the caller shares a group with that user (404 otherwise). */

/** PUT /activity/:id/cheer and DELETE /activity/:id/cheer: cheer or un-cheer. Must share a group. */
