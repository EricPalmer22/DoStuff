import { Link, Stack } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { HeaderButton } from '@/components/header-button';
import { Room } from '@/components/room';
import { colors, spacing } from '@/components/theme';
import { placeItem } from '@/db/inventory';
import { catalogItem } from '@/game/catalog';
import { SPECIES } from '@/game/companion';
import { useCompanion } from '@/hooks/use-companion';
import { useCoins, useInventory } from '@/hooks/use-inventory';
import { useToday } from '@/hooks/use-today';

export default function HomeScreen() {
  const today = useToday();
  const { companion, stage, mood, overdueChores } = useCompanion();
  const coins = useCoins();
  const items = useInventory();
  const placedItems = items.filter((item) => item.x !== null);
  const storedItems = items.filter((item) => item.x === null);

  if (!companion) {
    return <Text style={styles.empty}>Hatch your companion first.</Text>;
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: `${companion.name}'s home`,
          headerRight: () => (
            <View style={styles.headerButtons}>
              <Link href="/collection" asChild>
                <HeaderButton label="Collection" />
              </Link>
              <Link href="/shop" asChild>
                <HeaderButton label="Shop" />
              </Link>
            </View>
          ),
        }}
      />

      <Text style={styles.coins}>🪙 {coins}</Text>

      <Room
        creature={SPECIES[companion.species].stages[stage.index]}
        happy={mood === 'thriving' || mood === 'happy'}
        placedItems={placedItems}
        overdueChores={overdueChores}
        today={today}
      />

      <Text style={styles.hint}>
        Drag items to arrange them. Drag one below the room to put it away.
      </Text>

      <ScrollView contentContainerStyle={styles.storage}>
        <Text style={styles.sectionTitle}>Put away</Text>
        {storedItems.length === 0 ? (
          <Text style={styles.hint}>Nothing in storage. Visit the shop to buy decor.</Text>
        ) : (
          <View style={styles.storedItems}>
            {storedItems.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => placeItem(item.id, 0.5, 0.5)}
                style={styles.storedItem}
              >
                <Text style={styles.storedEmoji}>{catalogItem(item.itemId)?.emoji ?? '❓'}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  coins: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'right',
  },
  hint: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
  },
  storage: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.muted,
    textTransform: 'uppercase',
  },
  storedItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  storedItem: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storedEmoji: {
    fontSize: 32,
  },
  empty: {
    textAlign: 'center',
    color: colors.muted,
    marginTop: spacing.xl,
  },
});
