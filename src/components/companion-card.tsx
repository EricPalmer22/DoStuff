import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SPECIES, type Mood } from '@/game/companion';
import { useCompanion } from '@/hooks/use-companion';
import { useCoins } from '@/hooks/use-inventory';

import { Bouncing } from './bouncing';

import { colors, spacing } from './theme';

const MOOD_EMOJI: Record<Mood, string> = {
  thriving: '💖',
  happy: '😊',
  waiting: '💤',
  mopey: '😢',
};

export function CompanionCard() {
  const { companion, canHatch, level, stage, mood, overdueRequired } = useCompanion();
  const coins = useCoins();

  if (!companion) {
    return (
      <View style={styles.card}>
        <Text style={styles.creature}>🥚</Text>
        {canHatch ? (
          <Link href="/hatch" asChild>
            <Pressable style={styles.hatchButton}>
              <Text style={styles.hatchLabel}>Your egg is hatching!</Text>
            </Pressable>
          </Link>
        ) : (
          <Text style={styles.message}>Finish your first task to hatch this egg.</Text>
        )}
      </View>
    );
  }

  const moodMessages: Record<Mood, string> = {
    thriving: `${companion.name} is thriving!`,
    happy: `${companion.name} is happy you're getting things done.`,
    waiting: `${companion.name} is waiting to see what you do today.`,
    mopey: `${companion.name} is mopey about ${overdueRequired} overdue chore${overdueRequired === 1 ? '' : 's'}.`,
  };

  return (
    <Link href="/home" asChild>
      <Pressable style={styles.card}>
        <View style={styles.creatureRow}>
          <Bouncing active={mood === 'thriving' || mood === 'happy'}>
            <Text style={styles.creature}>{SPECIES[companion.species].stages[stage.index]}</Text>
          </Bouncing>
          <Text style={styles.moodBubble}>{MOOD_EMOJI[mood]}</Text>
        </View>
        <Text style={styles.name}>{companion.name}</Text>
        <Text style={styles.stage}>
          {stage.name} · Lv {level}
          {stage.nextStageLevel && ` · grows at Lv ${stage.nextStageLevel}`}
        </Text>
        <Text style={[styles.message, mood === 'mopey' && styles.mopey]}>{moodMessages[mood]}</Text>
        <Text style={styles.visit}>🪙 {coins} · Visit home ›</Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.xs,
  },
  creatureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  creature: {
    fontSize: 72,
  },
  moodBubble: {
    fontSize: 24,
    marginLeft: -spacing.sm,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  stage: {
    fontSize: 13,
    color: colors.muted,
  },
  message: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  mopey: {
    color: colors.overdue,
  },
  visit: {
    fontSize: 13,
    color: colors.primary,
    marginTop: spacing.sm,
  },
  hatchButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.sm,
  },
  hatchLabel: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
