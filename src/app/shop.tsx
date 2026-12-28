import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/components/theme';
import { buyItem } from '@/db/inventory';
import { CATALOG, isUnlocked } from '@/game/catalog';
import { useCompletedByCategory } from '@/hooks/use-collection';
import { useCoins, useInventory } from '@/hooks/use-inventory';
import { useToday } from '@/hooks/use-today';

const SHOP_ITEMS = CATALOG.filter((item) => item.price !== undefined);

export default function ShopScreen() {
  const today = useToday();
  const coins = useCoins();
  const items = useInventory();
  const completedByCategory = useCompletedByCategory();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.coins}>🪙 {coins}</Text>

      {SHOP_ITEMS.map((item) => {
        const price = item.price ?? 0;
        const owned = items.filter((owned) => owned.itemId === item.id).length;
        const unlocked = isUnlocked(item, completedByCategory);
        const canBuy = unlocked && coins >= price;

        return (
          <View key={item.id} style={styles.row}>
            <Text style={[styles.emoji, !unlocked && styles.locked]}>{item.emoji}</Text>
            <View style={styles.text}>
              <Text style={styles.name}>{item.name}</Text>
              {item.unlock && !unlocked && (
                <Text style={styles.detail}>
                  🔒 {item.unlock.category} tasks:{' '}
                  {completedByCategory.get(item.unlock.category) ?? 0} / {item.unlock.tasks}
                </Text>
              )}
              {owned > 0 && <Text style={styles.detail}>Owned: {owned}</Text>}
            </View>
            <Pressable
              onPress={() => buyItem(item.id, price, today)}
              disabled={!canBuy}
              style={[styles.buy, !canBuy && styles.disabled]}
            >
              <Text style={styles.buyLabel}>🪙 {price}</Text>
            </Pressable>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  coins: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'right',
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.md,
  },
  emoji: {
    fontSize: 32,
  },
  locked: {
    opacity: 0.3,
  },
  text: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    color: colors.text,
  },
  detail: {
    fontSize: 13,
    color: colors.muted,
  },
  buy: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  disabled: {
    opacity: 0.4,
  },
  buyLabel: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
