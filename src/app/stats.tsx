import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/components/theme';
import { buildHeatmap, type HeatmapDay } from '@/domain/heatmap';
import { useCompletedByCategory } from '@/hooks/use-collection';
import { useProgress } from '@/hooks/use-progress';
import { useToday } from '@/hooks/use-today';

const WEEKS_SHOWN = 16;
const INTENSITY_COLORS = ['#E8EBEF', '#C6E6CF', '#8FD0A2', '#3BA55D', '#1F7A3E'];

export default function StatsScreen() {
  const today = useToday();
  const { dailyPoints, streak, level, xp, completedCount } = useProgress();
  const completedByCategory = useCompletedByCategory();
  const weeks = buildHeatmap(dailyPoints, streak.frozenDays, today, WEEKS_SHOWN);
  const mostInCategory = Math.max(1, ...completedByCategory.values());

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.tiles}>
        <StatTile label="Current streak" value={`🔥 ${streak.current}`} />
        <StatTile label="Longest streak" value={`${streak.longest}`} />
        <StatTile label="Tasks done" value={`${completedCount}`} />
        <StatTile label={`Level ${level.level}`} value={`${xp} XP`} />
      </View>

      <Text style={styles.sectionTitle}>Last {WEEKS_SHOWN} weeks</Text>
      <View style={styles.card}>
        <View style={styles.heatmap}>
          {weeks.map((week) => (
            <View key={week[0].day} style={styles.week}>
              {week.map((day) => (
                <HeatmapCell key={day.day} day={day} />
              ))}
            </View>
          ))}
        </View>
        <Text style={styles.legend}>Darker = closer to your daily goal · ❄️ = streak freeze</Text>
      </View>

      <Text style={styles.sectionTitle}>By category</Text>
      <View style={styles.card}>
        {completedByCategory.size === 0 && <Text style={styles.legend}>Nothing done yet.</Text>}
        {[...completedByCategory].map(([category, completed]) => (
          <View key={category} style={styles.categoryRow}>
            <Text style={styles.categoryName}>{category}</Text>
            <View style={styles.barTrack}>
              <View style={[styles.bar, { width: `${(completed / mostInCategory) * 100}%` }]} />
            </View>
            <Text style={styles.categoryCount}>{completed}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.tile}>
      <Text style={styles.tileValue}>{value}</Text>
      <Text style={styles.tileLabel}>{label}</Text>
    </View>
  );
}

function HeatmapCell({ day }: { day: HeatmapDay }) {
  if (day.future) return <View style={[styles.cell, styles.futureCell]} />;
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
  container: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    flexBasis: '48%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
  },
  tileValue: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
  },
  tileLabel: {
    fontSize: 13,
    color: colors.muted,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.muted,
    textTransform: 'uppercase',
    marginTop: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.md,
  },
  heatmap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  week: {
    gap: 3,
  },
  cell: {
    width: 16,
    height: 16,
    borderRadius: 3,
  },
  futureCell: {
    backgroundColor: 'transparent',
  },
  frozenCell: {
    backgroundColor: '#D6ECFA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  frozenIcon: {
    fontSize: 9,
  },
  legend: {
    fontSize: 12,
    color: colors.muted,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  categoryName: {
    width: 80,
    fontSize: 14,
    color: colors.text,
  },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  categoryCount: {
    width: 32,
    textAlign: 'right',
    fontSize: 14,
    color: colors.muted,
  },
});
