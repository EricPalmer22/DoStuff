import { Link, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { SPECIES, type Mood } from '@/game/companion';
import { useCompanion } from '@/hooks/use-companion';
import { useCoins } from '@/hooks/use-inventory';

import { Bouncing } from './bouncing';
import { Button } from './button';
import { PressableScale } from './pressable-scale';
import { colors, fonts, gradients, radius, shadows, spacing, type } from './theme';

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
        <Bouncing active={canHatch} style={styles.halo}>
          <Text style={styles.creature}>🥚</Text>
        </Bouncing>
        {canHatch ? (
          <Button
            label="Your egg is hatching! 🐣"
            variant="gold"
            onPress={() => router.push('/hatch')}
          />
        ) : (
          <View style={styles.bubble}>
            <Text style={styles.message}>Finish your first task to hatch this egg.</Text>
          </View>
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
      <PressableScale style={styles.card}>
        <View>
          <Bouncing active={mood === 'thriving' || mood === 'happy'} style={styles.halo}>
            <Text style={styles.creature}>{SPECIES[companion.species].stages[stage.index]}</Text>
          </Bouncing>
          <View style={styles.moodBadge}>
            <Text style={styles.moodEmoji}>{MOOD_EMOJI[mood]}</Text>
          </View>
        </View>

        <View style={styles.identity}>
          <Text style={styles.name}>{companion.name}</Text>
          <View style={styles.stagePill}>
            <Text style={styles.stage}>
              {stage.name} · Lv {level}
            </Text>
          </View>
          {stage.nextStageLevel && (
            <Text style={styles.grows}>Grows at Lv {stage.nextStageLevel}</Text>
          )}
        </View>

        <View style={styles.bubble}>
          <Text style={[styles.message, mood === 'mopey' && styles.mopey]}>
            {moodMessages[mood]}
          </Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.footerPill}>
            <Text style={styles.footerLabel}>🪙 {coins}</Text>
          </View>
          <View style={styles.footerPill}>
            <Text style={styles.footerLabel}>Visit home ›</Text>
          </View>
        </View>
      </PressableScale>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundImage: gradients.hero,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
    ...shadows.raised,
  },
  halo: {
    width: 136,
    height: 136,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  creature: {
    fontSize: 80,
    lineHeight: 96,
  },
  moodBadge: {
    position: 'absolute',
    top: 0,
    right: -4,
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  moodEmoji: {
    fontSize: 22,
  },
  identity: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  name: {
    ...type.display,
    color: colors.onColor,
  },
  stagePill: {
    paddingVertical: 3,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  stage: {
    ...type.label,
    color: colors.onColor,
  },
  grows: {
    ...type.caption,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  bubble: {
    alignSelf: 'stretch',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  message: {
    ...type.body,
    color: colors.text,
    textAlign: 'center',
  },
  mopey: {
    color: colors.overdue,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  footerPill: {
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  footerLabel: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
    color: colors.onColor,
  },
});
