import {
  ImpactFeedbackStyle,
  impactAsync,
  NotificationFeedbackType,
  notificationAsync,
} from 'expo-haptics';

import type { Vibration } from '@/game/milestones';

const BIG_PAUSE_MS = 180;

export function vibrate(vibration: Vibration) {
  switch (vibration) {
    case 'none':
      return;
    case 'tap':
      impactAsync(ImpactFeedbackStyle.Light);
      return;
    case 'celebrate':
      notificationAsync(NotificationFeedbackType.Success);
      return;
    case 'big':
      impactAsync(ImpactFeedbackStyle.Heavy);
      setTimeout(() => notificationAsync(NotificationFeedbackType.Success), BIG_PAUSE_MS);
      return;
  }
}
