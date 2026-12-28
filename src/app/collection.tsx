import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/components/theme';
import { CATALOG, type CatalogItem } from '@/game/catalog';
import { useInventory } from '@/hooks/use-inventory';

export default function CollectionScreen() {
  const items = useInventory();
  const ownedIds = new Set(items.map((item) => item.itemId));

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.summary}>
        {ownedIds.size} / {CATALOG.length} collected
      </Text>
      <View style={styles.grid}>
        {CATALOG.map((item) => {
          const owned = ownedIds.has(item.id);
          return (
            <View key={item.id} style={[styles.tile, styles[item.rarity]]}>
              <Text style={styles.emoji}>{owned ? item.emoji : '❔'}</Text>
              <Text style={styles.name} numberOfLines={1}>
                {owned ? item.name : howToGet(item)}
              </Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

function howToGet(item: CatalogItem): string {
  if (item.unlock) return `${item.unlock.tasks} ${item.unlock.category}`;
  if (item.price !== undefined) return 'Shop';
  return 'Gift only';
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  summary: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  tile: {
    width: 96,
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: 10,
    borderWidth: 2,
    backgroundColor: colors.surface,
  },
  common: {
    borderColor: colors.border,
  },
  rare: {
    borderColor: colors.primary,
  },
  epic: {
    borderColor: colors.epic,
  },
  emoji: {
    fontSize: 36,
  },
  name: {
    fontSize: 12,
    color: colors.muted,
  },
});
