import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { db } from '@/db/client';
import { settings } from '@/db/schema';
import { DEFAULT_LOOK } from '@/game/room-styles';
import type { RoomLook } from '@shared/social';

/** Undefined only for the first moment while the live query loads. */
export function useSettings() {
  return useLiveQuery(db.select().from(settings)).data[0];
}

export function useRoomLook(): RoomLook {
  const current = useSettings();
  return current
    ? { wall: current.roomWall, floor: current.roomFloor, rug: current.roomRug }
    : DEFAULT_LOOK;
}
