import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DAILY_GOAL_POINTS } from '@/config/balance';
import { useGiftAvailable } from '@/hooks/use-collection';
import { useProgress } from '@/hooks/use-progress';

import { colors, spacing } from './theme';

export function ProgressHeader() {
  const { todayPoints, streak, level } = useProgress();
  const goalHit = todayPoints >= DAILY_GOAL_POINTS;
  const giftAvailable = useGiftAvailable();

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={[styles.streak, !streak.doneToday && styles.pending]}>
          🔥 {streak.current} day streak
        </Text>
        <Text style={styles.freezes}>{'❄️'.repeat(streak.freezes)}</Text>
      </View>
      {!streak.doneToday && streak.current > 0 && (
        <Text style={styles.hint}>Finish any task today to keep it going.</Text>
      )}

      <Meter
        label={goalHit ? 'Daily goal hit!' : 'Daily goal'}
        value={todayPoints}
        max={DAILY_GOAL_POINTS}
        color={colors.success}
      />
      {giftAvailable && (
        <Link href="/gift" asChild>
          <Pressable style={styles.gift}>
            <Text style={styles.giftLabel}>🎁 Open your daily gift</Text>
          </Pressable>
        </Link>
      )}
      <Meter
        label={`Level ${level.level}`}
        value={level.xpIntoLevel}
        max={level.xpForNextLevel}
        color={colors.primary}
      />
    </View>
  );
}

interface MeterProps {
  label: string;
  value: number;
  max: number;
  color: string;
}

function Meter({ label, value, max, color }: MeterProps) {
  const fraction = Math.min(1, value / max);

  return (
    <View style={styles.meter}>
      <View style={styles.meterLabels}>
        <Text style={styles.meterLabel}>{label}</Text>
        <Text style={styles.meterValue}>
          {value} / {max}
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${fraction * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  streak: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  pending: {
    opacity: 0.5,
  },
  freezes: {
    fontSize: 18,
  },
  hint: {
    fontSize: 13,
    color: colors.overdue,
    marginTop: -spacing.sm,
  },
  meter: {
    gap: spacing.xs,
  },
  gift: {
    backgroundColor: colors.success,
    borderRadius: 8,
    padding: spacing.sm,
    alignItems: 'center',
  },
  giftLabel: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  meterLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  meterLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
  },
  meterValue: {
    fontSize: 13,
    color: colors.muted,
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
});
