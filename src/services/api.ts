import type {
  Activity,
  ActivityInput,
  ApiError,
  Group,
  GroupDetail,
  Member,
  ProfileSnapshot,
  RecoverResponse,
  RegisterResponse,
} from '@shared/social';

import { API_URL } from '@/config/social';
import { getAccount } from '@/db/account';

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = getAccount()?.token;
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    const error: ApiError | null = await response.json().catch(() => null);
    throw new Error(error?.error ?? `Request failed (${response.status})`);
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

export const api = {
  register: (displayName: string) => request<RegisterResponse>('POST', '/users', { displayName }),
  recover: (recoveryCode: string) =>
    request<RecoverResponse>('POST', '/users/recover', { recoveryCode }),
  putSnapshot: (snapshot: ProfileSnapshot) => request<void>('PUT', '/me/snapshot', snapshot),
  putActivity: (since: string, activities: ActivityInput[]) =>
    request<void>('PUT', '/me/activity', { since, activities }),
  groups: () => request<Group[]>('GET', '/groups'),
  createGroup: (name: string) => request<Group>('POST', '/groups', { name }),
  joinGroup: (inviteCode: string) => request<Group>('POST', '/groups/join', { inviteCode }),
  group: (id: string) => request<GroupDetail>('GET', `/groups/${id}`),
  leaveGroup: (id: string) => request<void>('DELETE', `/groups/${id}/members/me`),
  feed: (groupId: string) => request<Activity[]>('GET', `/groups/${groupId}/feed`),
  member: (userId: string) => request<Member>('GET', `/users/${userId}`),
  cheer: (activityId: string) => request<void>('PUT', `/activity/${activityId}/cheer`),
  uncheer: (activityId: string) => request<void>('DELETE', `/activity/${activityId}/cheer`),
};
