import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/components/theme';
import { buyItem } from '@/db/inventory';
import { CATALOG } from '@/game/catalog';
import { useCoins, useInventory } from '@/hooks/use-inventory';
import { useToday } from '@/hooks/use-today';

export default function ShopScreen() {
  const today = useToday();
  const coins = useCoins();
  const items = useInventory();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.coins}>🪙 {coins}</Text>

      {CATALOG.map((item) => {
        const owned = items.filter((owned) => owned.itemId === item.id).length;
        const canAfford = coins >= item.price;

        return (
          <View key={item.id} style={styles.row}>
            <Text style={styles.emoji}>{item.emoji}</Text>
            <View style={styles.text}>
              <Text style={styles.name}>{item.name}</Text>
              {owned > 0 && <Text style={styles.owned}>Owned: {owned}</Text>}
            </View>
            <Pressable
              onPress={() => buyItem(item, today)}
              disabled={!canAfford}
              style={[styles.buy, !canAfford && styles.disabled]}
            >
              <Text style={styles.buyLabel}>🪙 {item.price}</Text>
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
  text: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    color: colors.text,
  },
  owned: {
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
