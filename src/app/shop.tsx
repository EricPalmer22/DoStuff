import { useCallback, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { pick } from '@/copy/say';
import { purchaseLines, screens } from '@/copy/voice';
import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { CoinPill } from '@/components/coin-pill';
import { PurchaseCelebration, type Purchase } from '@/components/purchase-celebration';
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
import { surface } from '@/components/room-backdrop';
import { buyItem } from '@/db/inventory';
import { applyRoomStyle } from '@/db/settings';
import { CATALOG, isExpired, isUnlocked, type CatalogItem } from '@/game/catalog';
import {
  daysLeftInSeason,
  daysUntilRestock,
  monthName,
  monthOf,
  priceOn,
  seasonalItems,
  weeklyStock,
} from '@/game/shop';
import { stylesFor, type RoomPart, type RoomStyle } from '@/game/room-styles';
import { useCompletedByCategory } from '@/hooks/use-collection';
import { useCoins, useInventory } from '@/hooks/use-inventory';
import { useRoomLook, useSettings } from '@/hooks/use-settings';
import { vibrate } from '@/services/haptics';
import { useToday } from '@/hooks/use-today';

const UNLOCKABLES = CATALOG.filter((item) => item.unlock);
const MAKEOVER: { part: RoomPart; title: string }[] = [
  { part: 'wall', title: '🖼️ Wallpaper' },
  { part: 'floor', title: '🪵 Floors' },
  { part: 'rug', title: '🧶 Rugs' },
];

type Tab = 'decor' | 'room' | 'unlocks';
const TABS: { tab: Tab; label: string }[] = [
  { tab: 'decor', label: '🛍️ Decor' },
  { tab: 'room', label: '🎨 Room' },
  { tab: 'unlocks', label: '🔒 Unlocks' },
];

export default function ShopScreen() {
  const today = useToday();
  const restockIn = daysUntilRestock(today);
  const seasonLeft = daysLeftInSeason(today);
  const [tab, setTab] = useState<Tab>('decor');
  const [purchase, setPurchase] = useState<Purchase | null>(null);
  const vibrationSetting = useSettings()?.vibration ?? 'all';
  const endCelebration = useCallback(() => setPurchase(null), []);

  function celebrate(name: string, glow: string, art: ReactNode) {
    const id = Date.now();
    setPurchase({ id, name, glow, art, line: pick(purchaseLines, String(id)) });
    if (vibrationSetting !== 'off') vibrate('celebrate');
  }
  const sections = {
    decor: [
      {
        title: `🗓️ ${monthName(monthOf(today))} collection`,
        note: `${seasonLeft} ${seasonLeft === 1 ? 'day' : 'days'} left`,
        items: seasonalItems(monthOf(today)),
      },
      {
        title: '🛍️ This week',
        note: `New stock in ${restockIn} ${restockIn === 1 ? 'day' : 'days'}`,
        items: weeklyStock(today),
      },
    ],
    room: [],
    unlocks: [{ title: '🔒 Unlockables', note: 'Earned by finishing tasks', items: UNLOCKABLES }],
  }[tab];

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.hero}>
          <View style={styles.heroText}>
            <Text style={styles.heroTitle}>{screens.shopTitle}</Text>
            <Text style={styles.heroSubtitle}>{screens.shopSubtitle}</Text>
          </View>
          <CoinPill />
        </View>

        <View style={styles.tabs}>
          {TABS.map((option) => (
            <Chip
              key={option.tab}
              label={option.label}
              selected={tab === option.tab}
              onPress={() => setTab(option.tab)}
            />
          ))}
        </View>

        {sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <SectionHeader
              title={section.title}
              right={<Text style={styles.note}>{section.note}</Text>}
            />
            <View style={styles.grid}>
              {section.items.map((item, index) => (
                <ShopCard key={item.id} item={item} index={index} onBought={celebrate} />
              ))}
            </View>
          </View>
        ))}

        {tab === 'room' &&
          MAKEOVER.map(({ part, title }) => (
            <View key={part} style={styles.section}>
              <SectionHeader title={title} right={<Text style={styles.note}>Yours to keep</Text>} />
              <View style={styles.grid}>
                {stylesFor(part).map((option, index) => (
                  <StyleCard key={option.id} option={option} index={index} onBought={celebrate} />
                ))}
              </View>
            </View>
          ))}
      </ScrollView>
      {purchase && <PurchaseCelebration purchase={purchase} onDone={endCelebration} />}
    </View>
  );
}

type OnBought = (name: string, glow: string, art: ReactNode) => void;

interface StyleCardProps {
  option: RoomStyle;
  index: number;
  onBought: OnBought;
}

/** A wallpaper, floor or rug. Buying one puts it in the room right away. */
function StyleCard({ option, index, onBought }: StyleCardProps) {
  const today = useToday();
  const coins = useCoins();
  const items = useInventory();
  const look = useRoomLook();
  const owned = option.price === 0 || items.some((item) => item.itemId === option.id);
  const inUse = look[option.part] === option.id;
  const price = priceOn(option.id, option.price, today);

  function buy() {
    buyItem(option.id, price, today);
    applyRoomStyle(option);
    onBought(
      option.name,
      colors.primary,
      <View style={[styles.celebrationSwatch, surface(option)]} />,
    );
  }

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 40).springify()}
      style={[styles.card, { borderColor: inUse ? colors.success : colors.border }]}
    >
      <View
        style={[
          styles.swatch,
          surface(option),
          option.part === 'rug' && [styles.rugSwatch, { borderColor: option.trim }],
        ]}
      />
      <Text style={styles.name} numberOfLines={1}>
        {option.name}
      </Text>
      {owned ? (
        <Button
          label={inUse ? '✓ In use' : 'Use'}
          variant="secondary"
          onPress={() => applyRoomStyle(option)}
          disabled={inUse}
          style={styles.buy}
        />
      ) : (
        <Button
          label={`🪙 ${price}`}
          variant="gold"
          onPress={buy}
          disabled={coins < price}
          style={styles.buy}
        />
      )}
    </Animated.View>
  );
}

interface ShopCardProps {
  item: CatalogItem;
  index: number;
  onBought: OnBought;
}

function ShopCard({ item, index, onBought }: ShopCardProps) {
  const today = useToday();
  const coins = useCoins();
  const items = useInventory();
  const completedByCategory = useCompletedByCategory();
  const price = priceOn(item.id, item.price ?? 0, today);
  const owned = items.filter(
    (owned) => owned.itemId === item.id && !isExpired(item, owned.acquiredDay, today),
  );
  const unlocked = isUnlocked(item, completedByCategory);
  const rarity = rarityColors[item.rarity];

  function buy() {
    buyItem(item.id, price, today);
    onBought(item.name, rarity.main, <Text style={styles.celebrationEmoji}>{item.emoji}</Text>);
  }

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 40).springify()}
      style={[styles.card, { borderColor: rarity.soft }]}
    >
      {owned.length > 0 && (
        <View style={styles.ownedBadge}>
          <Text style={styles.ownedText}>{item.lastsDays ? 'Active' : `×${owned.length}`}</Text>
        </View>
      )}
      <View style={[styles.emojiBubble, { backgroundColor: rarity.soft }]}>
        <Text style={[styles.emoji, !unlocked && styles.locked]}>{item.emoji}</Text>
      </View>
      <Text style={styles.name} numberOfLines={1}>
        {item.name}
      </Text>
      <Text style={[styles.rarity, { color: item.lastsDays ? colors.freeze : rarity.main }]}>
        {item.lastsDays
          ? `⏳ ${item.lastsDays} ${item.lastsDays === 1 ? 'day' : 'days'}`
          : item.rarity}
      </Text>

      {item.unlock && !unlocked ? (
        <UnlockProgress
          category={item.unlock.category}
          completed={completedByCategory.get(item.unlock.category) ?? 0}
          needed={item.unlock.tasks}
        />
      ) : (
        <Button
          label={`🪙 ${price}`}
          variant="gold"
          onPress={buy}
          disabled={!unlocked || coins < price}
          style={styles.buy}
        />
      )}
    </Animated.View>
  );
}

interface UnlockProgressProps {
  category: string;
  completed: number;
  needed: number;
}

function UnlockProgress({ category, completed, needed }: UnlockProgressProps) {
  const color = categoryColor(category);

  return (
    <View style={styles.unlock}>
      <Text style={styles.unlockText} numberOfLines={1}>
        🔒 {completed} / {needed} {category}
      </Text>
      <ProgressBar
        fraction={completed / needed}
        fill={`linear-gradient(90deg, ${color} 0%, ${color} 100%)`}
        height={8}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  celebrationEmoji: {
    fontSize: 84,
  },
  celebrationSwatch: {
    ...StyleSheet.absoluteFill,
  },
  container: {
    padding: spacing.lg,
    gap: spacing.xl,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundImage: gradients.hero,
    ...shadows.raised,
  },
  heroText: {
    flex: 1,
    gap: spacing.xs,
  },
  heroTitle: {
    ...type.title,
    color: colors.onColor,
  },
  heroSubtitle: {
    ...type.caption,
    color: colors.onColor,
    opacity: 0.9,
  },
  tabs: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  section: {
    gap: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.md,
  },
  card: {
    width: '47.5%',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 2,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  ownedBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: colors.success,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  ownedText: {
    fontFamily: fonts.extrabold,
    fontSize: 12,
    color: colors.background,
  },
  note: {
    ...type.caption,
    color: colors.muted,
  },
  emojiBubble: {
    width: 76,
    height: 76,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  emoji: {
    fontSize: 44,
  },
  swatch: {
    width: '100%',
    height: 76,
    borderRadius: radius.md,
    marginBottom: spacing.xs,
  },
  rugSwatch: {
    width: '80%',
    borderRadius: radius.pill,
    borderWidth: 4,
  },
  locked: {
    opacity: 0.3,
  },
  name: {
    ...type.heading,
    color: colors.text,
  },
  rarity: {
    ...type.label,
    fontSize: 11,
  },
  buy: {
    alignSelf: 'stretch',
    marginTop: spacing.sm,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
  },
  unlock: {
    alignSelf: 'stretch',
    gap: spacing.xs + 2,
    marginTop: spacing.sm,
    paddingVertical: spacing.sm,
  },
  unlockText: {
    ...type.caption,
    fontFamily: fonts.bold,
    color: colors.muted,
    textAlign: 'center',
  },
});
