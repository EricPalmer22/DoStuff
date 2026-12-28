import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Card } from '@/components/card';
import { ProgressBar } from '@/components/progress-bar';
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
  rarityColors,
} from '@/components/theme';
import { CATALOG, TROPHIES, type CatalogItem } from '@/game/catalog';
import { monthName, monthOf } from '@/game/shop';
import { useCompletedByCategory } from '@/hooks/use-collection';
import { useInventory } from '@/hooks/use-inventory';
import { useToday } from '@/hooks/use-today';

/** Temporary treats come and go, so only lasting items count toward the collection. */
const COLLECTIBLES = CATALOG.filter((item) => !item.lastsDays);
const UNLOCK_CATEGORIES = [
  ...new Set(CATALOG.flatMap((item) => (item.unlock ? [item.unlock.category] : []))),
];

export default function CollectionScreen() {
  const today = useToday();
  const items = useInventory();
  const completedByCategory = useCompletedByCategory();
  const ownedIds = new Set(items.map((item) => item.itemId));
  const ownedCount = COLLECTIBLES.filter((item) => ownedIds.has(item.id)).length;
  const currentMonth = monthOf(today);
  const months = Array.from({ length: 12 }, (_, i) => ((currentMonth - 1 + i) % 12) + 1);
  const sections = [
    { title: '🏆 Trophies', items: TROPHIES },
    { title: 'Everyday', items: COLLECTIBLES.filter((item) => !item.month && !item.trophyStreak) },
    ...months.map((month) => ({
      title: month === currentMonth ? `${monthName(month)} · in the shop now` : monthName(month),
      items: COLLECTIBLES.filter((item) => item.month === month),
    })),
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.heroEmoji}>🏆</Text>
        <View style={styles.heroText}>
          <Text style={styles.heroTitle}>
            {ownedCount} / {COLLECTIBLES.length} collected
          </Text>
          <ProgressBar fraction={ownedCount / COLLECTIBLES.length} fill={gradients.gold} />
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Category unlocks" />
        <Card>
          {UNLOCK_CATEGORIES.map((category) => (
            <CategoryProgress
              key={category}
              category={category}
              completed={completedByCategory.get(category) ?? 0}
            />
          ))}
        </Card>
      </View>

      {sections.map((section) => (
        <View key={section.title} style={styles.section}>
          <SectionHeader
            title={section.title}
            right={
              <Text style={styles.sectionCount}>
                {section.items.filter((item) => ownedIds.has(item.id)).length} /{' '}
                {section.items.length}
              </Text>
            }
          />
          <View style={styles.grid}>
            {section.items.map((item, index) => (
              <ItemTile key={item.id} item={item} owned={ownedIds.has(item.id)} index={index} />
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

interface ItemTileProps {
  item: CatalogItem;
  owned: boolean;
  index: number;
}

function ItemTile({ item, owned, index }: ItemTileProps) {
  const rarity = rarityColors[item.rarity];

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 25).springify()}
      style={[
        styles.tile,
        owned ? { backgroundColor: rarity.soft, borderColor: rarity.main } : styles.lockedTile,
      ]}
    >
      {owned ? (
        <Text style={styles.emoji}>{item.emoji}</Text>
      ) : (
        <View style={styles.mystery}>
          <Text style={styles.mysteryMark}>?</Text>
        </View>
      )}
      <Text style={[styles.name, owned && styles.ownedName]} numberOfLines={1}>
        {owned ? item.name : howToGet(item)}
      </Text>
      {owned && <Text style={[styles.rarity, { color: rarity.main }]}>{item.rarity}</Text>}
    </Animated.View>
  );
}

interface CategoryProgressProps {
  category: string;
  completed: number;
}

/** Progress toward the category's next unlock, with the items it unlocks. */
function CategoryProgress({ category, completed }: CategoryProgressProps) {
  const color = categoryColor(category);
  const unlocks = CATALOG.filter((item) => item.unlock?.category === category).sort(
    (a, b) => (a.unlock?.tasks ?? 0) - (b.unlock?.tasks ?? 0),
  );
  const nextUnlock =
    unlocks.find((item) => (item.unlock?.tasks ?? 0) > completed) ?? unlocks.at(-1);
  const goal = nextUnlock?.unlock?.tasks ?? 0;

  return (
    <View style={styles.category}>
      <View style={styles.categoryRow}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text style={styles.categoryName}>{category}</Text>
        <Text style={styles.unlockEmojis}>
          {unlocks.map((item) => (
            <Text key={item.id} style={(item.unlock?.tasks ?? 0) > completed && styles.lockedEmoji}>
              {item.emoji}
            </Text>
          ))}
        </Text>
        <Text style={[styles.categoryCount, { color }]}>
          {Math.min(completed, goal)} / {goal}
        </Text>
      </View>
      <ProgressBar
        fraction={goal ? completed / goal : 1}
        fill={`linear-gradient(90deg, ${color}AA 0%, ${color} 100%)`}
        height={10}
      />
    </View>
  );
}

function howToGet(item: CatalogItem): string {
  if (item.trophyStreak) return `${item.trophyStreak}-day streak`;
  if (item.unlock) return `${item.unlock.tasks} ${item.unlock.category}`;
  if (item.month) return `${monthName(item.month)} shop`;
  if (item.price !== undefined) return 'Shop';
  return 'Gift only';
}

const styles = StyleSheet.create({
  sectionCount: {
    ...type.caption,
    color: colors.muted,
  },
  container: {
    padding: spacing.lg,
    gap: spacing.xl,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundImage: gradients.hero,
    ...shadows.raised,
  },
  heroEmoji: {
    fontSize: 48,
  },
  heroText: {
    flex: 1,
    gap: spacing.sm,
  },
  heroTitle: {
    ...type.title,
    color: colors.onColor,
  },
  section: {
    gap: spacing.md,
  },
  category: {
    gap: spacing.sm,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
  },
  categoryName: {
    ...type.heading,
    color: colors.text,
    flex: 1,
  },
  unlockEmojis: {
    fontSize: 18,
  },
  lockedEmoji: {
    opacity: 0.3,
  },
  categoryCount: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
    minWidth: 52,
    textAlign: 'right',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.md,
  },
  tile: {
    width: '31%',
    alignItems: 'center',
    gap: 2,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: 2,
  },
  lockedTile: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  emoji: {
    fontSize: 40,
    lineHeight: 50,
  },
  mystery: {
    width: 50,
    height: 50,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mysteryMark: {
    fontFamily: fonts.black,
    fontSize: 26,
    color: colors.muted,
  },
  name: {
    ...type.caption,
    fontSize: 12,
    color: colors.muted,
  },
  ownedName: {
    fontFamily: fonts.bold,
    color: colors.text,
  },
  rarity: {
    ...type.label,
    fontSize: 10,
  },
});
