import { Link, Stack } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { EmptyState } from '@/components/empty-state';
import { CoinPill } from '@/components/coin-pill';
import { HeaderButton } from '@/components/header-button';
import { PressableScale } from '@/components/pressable-scale';
import { Room } from '@/components/room';
import { SectionHeader } from '@/components/section-header';
import { colors, fonts, radius, shadows, spacing, type } from '@/components/theme';
import { placeItem } from '@/db/inventory';
import { catalogItem, expiresOn, isExpired } from '@/game/catalog';
import { SPECIES, type Mood } from '@/game/companion';
import { daysBetween } from '@/domain/day';
import type { DayKey } from '@/domain/types';
import { useCompanion } from '@/hooks/use-companion';
import { useInventory } from '@/hooks/use-inventory';
import { useToday } from '@/hooks/use-today';

const MOOD_LABELS: Record<Mood, string> = {
  thriving: '🤩 Thriving',
  happy: '😊 Happy',
  waiting: '🙂 Waiting',
  mopey: '😔 Mopey',
};

export default function HomeScreen() {
  const today = useToday();
  const { companion, stage, mood, overdueChores } = useCompanion();
  const items = useInventory().filter((item) => {
    const catalogEntry = catalogItem(item.itemId);
    return !catalogEntry || !isExpired(catalogEntry, item.acquiredDay, today);
  });
  const placedItems = items.filter((item) => item.x !== null);
  const storedItems = items.filter((item) => item.x === null);

  if (!companion) {
    return <EmptyState emoji="🥚" title="No one home yet" message="Hatch your companion first." />;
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

      <View style={styles.statusRow}>
        <View style={styles.chips}>
          <Text style={styles.chip}>{stage.name}</Text>
          <Text style={styles.chip}>{MOOD_LABELS[mood]}</Text>
        </View>
        <CoinPill />
      </View>

      <View style={styles.roomFrame}>
        <Room
          creature={SPECIES[companion.species].stages[stage.index]}
          happy={mood === 'thriving' || mood === 'happy'}
          placedItems={placedItems}
          overdueChores={overdueChores}
          today={today}
        />
      </View>

      <Text style={styles.hint}>
        Drag items to arrange them. Drag one below the room to put it away.
      </Text>

      <View style={styles.tray}>
        <SectionHeader
          title="Put away"
          right={<Text style={styles.count}>{storedItems.length}</Text>}
        />
        {storedItems.length === 0 ? (
          <Text style={styles.trayEmpty}>Nothing in storage. Visit the shop to buy decor.</Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.storedItems}>
              {storedItems.map((item) => (
                <Animated.View key={item.id} entering={ZoomIn.springify()}>
                  <PressableScale
                    onPress={() => placeItem(item.id, 0.5, 0.5)}
                    style={styles.storedItem}
                  >
                    <Text style={styles.storedEmoji}>
                      {catalogItem(item.itemId)?.emoji ?? '❓'}
                    </Text>
                    <DaysLeft itemId={item.itemId} acquiredDay={item.acquiredDay} today={today} />
                  </PressableScale>
                </Animated.View>
              ))}
            </View>
          </ScrollView>
        )}
      </View>
    </View>
  );
}

interface DaysLeftProps {
  itemId: string;
  acquiredDay: DayKey;
  today: DayKey;
}

/** A small countdown badge on temporary items. */
function DaysLeft({ itemId, acquiredDay, today }: DaysLeftProps) {
  const item = catalogItem(itemId);
  const expiry = item && expiresOn(item, acquiredDay);
  if (!expiry) return null;

  return (
    <View style={styles.daysLeft}>
      <Text style={styles.daysLeftText}>⏳{daysBetween(today, expiry)}d</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chips: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chip: {
    ...type.caption,
    fontFamily: fonts.bold,
    color: colors.primary,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    overflow: 'hidden',
  },
  roomFrame: {
    padding: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadows.raised,
  },
  hint: {
    ...type.caption,
    color: colors.muted,
    textAlign: 'center',
  },
  tray: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  count: {
    ...type.label,
    color: colors.primary,
  },
  trayEmpty: {
    ...type.caption,
    color: colors.muted,
    textAlign: 'center',
    paddingVertical: spacing.sm,
  },
  storedItems: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  storedItem: {
    width: 60,
    height: 60,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  storedEmoji: {
    fontSize: 34,
  },
  daysLeft: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    borderRadius: radius.pill,
    paddingHorizontal: 5,
    backgroundColor: colors.freezeSoft,
    borderWidth: 1,
    borderColor: colors.freeze,
  },
  daysLeftText: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
    color: colors.freeze,
  },
});
