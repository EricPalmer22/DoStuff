import { Link } from 'expo-router';
import { useEffect, type PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { pick } from '@/copy/say';
import { screens } from '@/copy/voice';
import { DAILY_GOAL_POINTS } from '@/config/balance';
import { useGiftAvailable } from '@/hooks/use-collection';
import { useProgress } from '@/hooks/use-progress';

import { Card } from './card';
import { PressableScale } from './pressable-scale';
import { ProgressBar } from './progress-bar';
import { colors, fonts, gradients, radius, spacing, type } from './theme';

export function ProgressHeader() {
  const { todayPoints, streak, level } = useProgress();
  const goalHit = todayPoints >= DAILY_GOAL_POINTS;
  const giftAvailable = useGiftAvailable();

  return (
    <Card>
      <View style={styles.topRow}>
        <View style={[styles.streak, streak.doneToday ? styles.streakLit : styles.streakPending]}>
          <Text style={styles.flame}>🔥</Text>
          <Text style={[styles.streakCount, !streak.doneToday && styles.pendingText]}>
            {streak.current}
          </Text>
          <Text style={[styles.streakLabel, !streak.doneToday && styles.pendingText]}>
            day streak
          </Text>
        </View>
        {streak.freezes > 0 && (
          <View style={styles.freezes}>
            <Text style={styles.freezesLabel}>❄️ ×{streak.freezes}</Text>
          </View>
        )}
      </View>
      {!streak.doneToday && streak.current > 0 && (
        <Text style={styles.hint}>{pick(screens.streakHint, String(streak.current))}</Text>
      )}

      <Meter
        label={goalHit ? '🎉 Daily goal hit!' : '🎯 Daily goal'}
        value={todayPoints}
        max={DAILY_GOAL_POINTS}
        fill={goalHit ? gradients.gold : gradients.success}
      />
      {giftAvailable && (
        <Link href="/gift" asChild>
          <PressableScale style={styles.gift}>
            <Wiggle>
              <Text style={styles.giftEmoji}>🎁</Text>
            </Wiggle>
            <Text style={styles.giftLabel}>{screens.giftButton}</Text>
          </PressableScale>
        </Link>
      )}
      <Meter
        label={`⭐ Level ${level.level}`}
        value={level.xpIntoLevel}
        max={level.xpForNextLevel}
        fill={gradients.xp}
      />
    </Card>
  );
}

interface MeterProps {
  label: string;
  value: number;
  max: number;
  fill: string;
}

function Meter({ label, value, max, fill }: MeterProps) {
  return (
    <View style={styles.meter}>
      <View style={styles.meterLabels}>
        <Text style={styles.meterLabel}>{label}</Text>
        <Text style={styles.meterValue}>
          {value} / {max}
        </Text>
      </View>
      <ProgressBar fraction={value / max} fill={fill} />
    </View>
  );
}

/** Gives its children a little shake every couple of seconds. */
function Wiggle({ children }: PropsWithChildren) {
  const angle = useSharedValue(0);

  useEffect(() => {
    angle.set(
      withRepeat(
        withDelay(
          1500,
          withSequence(
            withTiming(-12, { duration: 80 }),
            withTiming(12, { duration: 120 }),
            withTiming(-8, { duration: 100 }),
            withTiming(0, { duration: 80 }),
          ),
        ),
        -1,
      ),
    );
  }, [angle]);

  const wiggleStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${angle.get()}deg` }] }));

  return <Animated.View style={wiggleStyle}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingVertical: spacing.xs + 2,
    paddingLeft: spacing.md,
    paddingRight: spacing.lg,
    borderRadius: radius.pill,
  },
  streakLit: {
    backgroundImage: gradients.streak,
    boxShadow: '0 0 18px rgba(255, 46, 99, 0.5)',
  },
  streakPending: {
    backgroundColor: colors.primarySoft,
  },
  flame: {
    fontSize: 22,
  },
  streakCount: {
    fontFamily: fonts.black,
    fontSize: 24,
    color: colors.onColor,
  },
  streakLabel: {
    fontFamily: fonts.extrabold,
    fontSize: 15,
    color: colors.onColor,
  },
  pendingText: {
    color: colors.muted,
  },
  freezes: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.freezeSoft,
  },
  freezesLabel: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
    color: colors.freeze,
  },
  hint: {
    ...type.caption,
    color: colors.overdue,
    marginTop: -spacing.xs,
  },
  meter: {
    gap: spacing.xs + 2,
  },
  meterLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  meterLabel: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
    color: colors.text,
  },
  meterValue: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.muted,
  },
  gift: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundImage: gradients.gold,
    boxShadow: `0 4px 0 ${colors.goldDark}`,
    marginBottom: 4,
  },
  giftEmoji: {
    fontSize: 24,
  },
  giftLabel: {
    fontFamily: fonts.black,
    fontSize: 16,
    color: colors.background,
  },
});
