import type { RoomStyle } from '@/game/room-styles';

import { db } from './client';
import { settings, type Settings } from './schema';

export function updateSettings(values: Partial<Omit<Settings, 'id'>>) {
  db.update(settings).set(values).run();
}

const LOOK_SETTING = { wall: 'roomWall', floor: 'roomFloor', rug: 'roomRug' } as const;

export function applyRoomStyle(style: RoomStyle) {
  updateSettings({ [LOOK_SETTING[style.part]]: style.id });
}
