import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { pick } from '@/copy/say';
import { screens } from '@/copy/voice';
import { Button } from '@/components/button';
import { colors, gradients, radius, spacing, type, rarityColors } from '@/components/theme';
import { receiveGift } from '@/db/inventory';
import type { CatalogItem } from '@/game/catalog';
import { pickGift } from '@/game/gifts';
import { giftPool } from '@/game/shop';
import { useCompletedByCategory, useGiftAvailable } from '@/hooks/use-collection';
import { useToday } from '@/hooks/use-today';

const OPENING_MS = 900;

export default function GiftScreen() {
  const today = useToday();
  const available = useGiftAvailable();
  const completedByCategory = useCompletedByCategory();
  const [gift, setGift] = useState<CatalogItem | null>(null);
  const [opening, setOpening] = useState(false);
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (!available) return;
    rotation.set(
      withRepeat(
        withSequence(
          withTiming(-8, { duration: 100 }),
          withTiming(8, { duration: 100 }),
          withTiming(-4, { duration: 100 }),
          withTiming(0, { duration: 100 }),
          withTiming(0, { duration: 1600 }),
        ),
        -1,
      ),
    );
  }, [available, rotation]);

  const presentStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.get()}deg` }, { scale: scale.get() }],
  }));

  function openGift() {
    const picked = pickGift(giftPool(today, completedByCategory), Math.random());
    receiveGift(picked.id, today);
    setGift(picked);
  }

  // Shake the present and swell it up before the reveal.
  function startOpening() {
    setOpening(true);
    rotation.set(
      withSequence(
        withTiming(-14, { duration: 50 }),
        withRepeat(withTiming(14, { duration: 60 }), 14, true),
      ),
    );
    scale.set(withSequence(withTiming(0.9, { duration: 150 }), withTiming(1.5, { duration: 750 })));
    setTimeout(openGift, OPENING_MS);
  }

  if (gift) return <GiftReveal gift={gift} />;

  return (
    <View style={styles.container}>
      <View style={[styles.halo, !available && styles.haloDim]}>
        <Animated.Text style={[styles.big, !available && styles.dim, presentStyle]}>
          🎁
        </Animated.Text>
      </View>
      {available ? (
        <>
          <Text style={styles.title}>{pick(screens.giftTitle, today)}</Text>
          <Text style={styles.hint}>{pick(screens.giftHint, today)}</Text>
          <Button
            label={opening ? 'Opening…' : screens.giftButton}
            variant="gold"
            onPress={startOpening}
            disabled={opening}
            style={styles.button}
          />
        </>
      ) : (
        <>
          <Text style={styles.title}>{screens.giftLockedTitle}</Text>
          <Text style={styles.hint}>{screens.giftLockedHint}</Text>
        </>
      )}
    </View>
  );
}

function GiftReveal({ gift }: { gift: CatalogItem }) {
  const rarity = rarityColors[gift.rarity];
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.set(
      withDelay(
        350,
        withSequence(
          withTiming(-14, { duration: 120 }),
          withTiming(12, { duration: 120 }),
          withTiming(-8, { duration: 120 }),
          withSpring(0),
        ),
      ),
    );
  }, [rotation]);

  const wiggleStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.get()}deg` }],
  }));

  return (
    <View style={styles.container}>
      <Animated.View
        entering={ZoomIn.springify()}
        style={[
          styles.halo,
          { backgroundColor: rarity.soft, boxShadow: `0 0 48px 8px ${rarity.main}66` },
        ]}
      >
        <Animated.Text entering={ZoomIn.delay(150).springify()} style={[styles.big, wiggleStyle]}>
          {gift.emoji}
        </Animated.Text>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(400).springify()}
        style={[styles.banner, { backgroundImage: rarity.gradient }]}
      >
        <Text style={styles.bannerText}>{gift.rarity}!</Text>
      </Animated.View>

      <Animated.Text entering={FadeInDown.delay(500).springify()} style={styles.title}>
        {gift.name}
      </Animated.Text>
      <Animated.Text entering={FadeInDown.delay(600).springify()} style={styles.hint}>
        It&apos;s waiting in your home&apos;s storage.
      </Animated.Text>

      <Animated.View entering={FadeInUp.delay(750).springify()} style={styles.button}>
        <Button label={pick(screens.giftDone, gift.id)} onPress={() => router.back()} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    backgroundImage: gradients.backdrop,
  },
  halo: {
    width: 200,
    height: 200,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    backgroundColor: colors.goldSoft,
    boxShadow: `0 0 48px 8px ${colors.gold}55`,
  },
  haloDim: {
    backgroundColor: colors.surface,
    boxShadow: 'none',
  },
  big: {
    fontSize: 104,
  },
  dim: {
    opacity: 0.45,
  },
  banner: {
    borderRadius: radius.pill,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.lg,
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
  },
  bannerText: {
    ...type.label,
    fontSize: 14,
    color: colors.onColor,
  },
  title: {
    ...type.display,
    color: colors.text,
    textAlign: 'center',
  },
  hint: {
    ...type.body,
    color: colors.muted,
    textAlign: 'center',
  },
  button: {
    alignSelf: 'stretch',
    marginTop: spacing.lg,
  },
});
