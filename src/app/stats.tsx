import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Card } from '@/components/card';
import { SectionHeader } from '@/components/section-header';
import {
  categoryColor,
  colors,
  fonts,
  gradients,
  radius,
  shadows,
  spacing,
  type,
} from '@/components/theme';
import { buildHeatmap, type HeatmapDay } from '@/domain/heatmap';
import { useCompletedByCategory } from '@/hooks/use-collection';
import { useProgress } from '@/hooks/use-progress';
import { useToday } from '@/hooks/use-today';

const WEEKS_SHOWN = 16;
const INTENSITY_COLORS = ['#1D1530', '#3A1A5E', '#6A1FB0', '#B44CFF', '#F07BFF'];

export default function StatsScreen() {
  const today = useToday();
  const { dailyPoints, streak, level, xp, completedCount } = useProgress();
  const completedByCategory = useCompletedByCategory();
  const weeks = buildHeatmap(dailyPoints, streak.frozenDays, today, WEEKS_SHOWN);
  const mostInCategory = Math.max(1, ...completedByCategory.values());

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Animated.View entering={FadeInDown.springify()} style={styles.tiles}>
        <StatTile
          emoji="🔥"
          label="Current streak"
          value={`${streak.current}`}
          gradient={gradients.streak}
        />
        <StatTile
          emoji="🏆"
          label="Longest streak"
          value={`${streak.longest}`}
          gradient={gradients.gold}
        />
        <StatTile
          emoji="✅"
          label="Tasks done"
          value={`${completedCount}`}
          gradient={gradients.success}
        />
        <StatTile
          emoji="⭐"
          label={`Level ${level.level}`}
          value={`${xp} XP`}
          gradient={gradients.hero}
        />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.section}>
        <SectionHeader title={`Last ${WEEKS_SHOWN} weeks`} />
        <Card>
          <View style={styles.heatmap}>
            {weeks.map((week) => (
              <View key={week[0].day} style={styles.week}>
                {week.map((day) => (
                  <HeatmapCell key={day.day} day={day} />
                ))}
              </View>
            ))}
          </View>
          <View style={styles.legend}>
            <Text style={styles.legendText}>Less</Text>
            {INTENSITY_COLORS.map((color) => (
              <View key={color} style={[styles.legendCell, { backgroundColor: color }]} />
            ))}
            <Text style={styles.legendText}>Goal</Text>
            <View style={styles.legendSpacer} />
            <View style={[styles.legendCell, styles.frozenCell]} />
            <Text style={styles.legendText}>Freeze</Text>
          </View>
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.section}>
        <SectionHeader title="By category" />
        <Card>
          {completedByCategory.size === 0 && (
            <Text style={styles.empty}>Nothing done yet. Your first task will show up here!</Text>
          )}
          {[...completedByCategory].map(([category, completed]) => (
            <View key={category} style={styles.categoryRow}>
              <Text style={styles.categoryName} numberOfLines={1}>
                {category}
              </Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.bar,
                    {
                      width: `${(completed / mostInCategory) * 100}%`,
                      backgroundColor: categoryColor(category),
                    },
                  ]}
                />
              </View>
              <Text style={styles.categoryCount}>{completed}</Text>
            </View>
          ))}
        </Card>
      </Animated.View>
    </ScrollView>
  );
}

interface StatTileProps {
  emoji: string;
  label: string;
  value: string;
  gradient: string;
}

function StatTile({ emoji, label, value, gradient }: StatTileProps) {
  return (
    <View style={[styles.tile, { backgroundImage: gradient }]}>
      <Text style={styles.tileEmoji}>{emoji}</Text>
      <Text style={styles.tileValue}>{value}</Text>
      <Text style={styles.tileLabel}>{label}</Text>
    </View>
  );
}

function HeatmapCell({ day }: { day: HeatmapDay }) {
  if (day.future) return <View style={styles.cell} />;
  if (day.frozen) {
    return (
      <View style={[styles.cell, styles.frozenCell]}>
        <Text style={styles.frozenIcon}>❄️</Text>
      </View>
    );
  }
  return <View style={[styles.cell, { backgroundColor: INTENSITY_COLORS[day.intensity] }]} />;
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
  },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
  section: {
    gap: spacing.sm,
  },
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  tile: {
    flexBasis: '46%',
    flexGrow: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: 2,
    ...shadows.raised,
  },
  tileEmoji: {
    fontSize: 26,
    marginBottom: spacing.xs,
  },
  tileValue: {
    ...type.display,
    fontSize: 28,
    lineHeight: 34,
    color: colors.onColor,
  },
  tileLabel: {
    ...type.caption,
    fontFamily: fonts.bold,
    color: colors.onColor,
    opacity: 0.9,
  },
  heatmap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  week: {
    gap: 4,
  },
  cell: {
    width: 16,
    height: 16,
    borderRadius: 5,
  },
  frozenCell: {
    backgroundColor: colors.freezeSoft,
    borderWidth: 1,
    borderColor: '#2B6B8A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  frozenIcon: {
    fontSize: 8,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  legendCell: {
    width: 12,
    height: 12,
    borderRadius: 4,
  },
  legendSpacer: {
    flex: 1,
  },
  legendText: {
    ...type.caption,
    fontSize: 12,
    color: colors.muted,
  },
  empty: {
    ...type.body,
    color: colors.muted,
    textAlign: 'center',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  categoryName: {
    ...type.body,
    fontFamily: fonts.bold,
    width: 90,
    color: colors.text,
  },
  barTrack: {
    flex: 1,
    height: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: radius.pill,
  },
  categoryCount: {
    ...type.heading,
    fontFamily: fonts.extrabold,
    width: 36,
    textAlign: 'right',
    color: colors.text,
  },
});
