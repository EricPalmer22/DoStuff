import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { FadeOutUp, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { milestonesBetween, vibrationFor, type ProgressSnapshot } from '@/game/milestones';
import { useCompanion } from '@/hooks/use-companion';
import { useProgress } from '@/hooks/use-progress';
import { useSettings } from '@/hooks/use-settings';
import { vibrate } from '@/services/haptics';

import { colors, gradients, radius, shadows, spacing, type } from './theme';

const SHOW_FOR_MS = 2500;

/** Watches progress and briefly shows (and vibrates for) what was just gained. */
export function CelebrationToast() {
  const insets = useSafeAreaInsets();
  const { loaded, xp, level, todayPoints, streak, targetsHit } = useProgress();
  const { companion } = useCompanion();
  const vibrationSetting = useSettings()?.vibration ?? 'all';
  const [toast, setToast] = useState<{ id: number; messages: string[] } | null>(null);
  const previous = useRef<ProgressSnapshot | null>(null);

  // Compare by content, so only real changes in progress are checked.
  const snapshotKey = JSON.stringify({
    xp,
    level: level.level,
    todayPoints,
    streak: streak.current,
    longestStreak: streak.longest,
    doneToday: streak.doneToday,
    targetsHit,
  } satisfies ProgressSnapshot);

  useEffect(() => {
    if (!loaded) return;
    const current: ProgressSnapshot = JSON.parse(snapshotKey);
    if (previous.current) {
      const milestones = milestonesBetween(previous.current, current, companion?.name);
      if (milestones.length > 0) {
        setToast({ id: Date.now(), messages: milestones.map((m) => m.message) });
        vibrate(vibrationFor(milestones, vibrationSetting));
      }
    }
    previous.current = current;
  }, [loaded, snapshotKey, companion?.name, vibrationSetting]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), SHOW_FOR_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;

  return (
    <Animated.View
      key={toast.id}
      entering={ZoomIn.springify()}
      exiting={FadeOutUp}
      style={[styles.toast, { top: insets.top + spacing.sm }]}
    >
      {toast.messages.map((message) => (
        <Text key={message} style={styles.message}>
          {message}
        </Text>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    maxWidth: '90%',
    backgroundImage: gradients.hero,
    borderRadius: radius.xl,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    gap: spacing.xs,
    pointerEvents: 'none',
    ...shadows.raised,
  },
  message: {
    ...type.heading,
    color: colors.onColor,
    textAlign: 'center',
  },
});
