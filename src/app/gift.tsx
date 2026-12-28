import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/components/theme';
import { receiveGift } from '@/db/inventory';
import { CATALOG, isUnlocked, type CatalogItem, type Rarity } from '@/game/catalog';
import { pickGift } from '@/game/gifts';
import { useCompletedByCategory, useGiftAvailable } from '@/hooks/use-collection';
import { useToday } from '@/hooks/use-today';

const RARITY_COLORS: Record<Rarity, string> = {
  common: colors.muted,
  rare: colors.primary,
  epic: colors.epic,
};

export default function GiftScreen() {
  const today = useToday();
  const available = useGiftAvailable();
  const completedByCategory = useCompletedByCategory();
  const [gift, setGift] = useState<CatalogItem | null>(null);

  function openGift() {
    const pool = CATALOG.filter((item) => isUnlocked(item, completedByCategory));
    const picked = pickGift(pool, Math.random());
    receiveGift(picked.id, today);
    setGift(picked);
  }

  if (gift) {
    return (
      <View style={styles.container}>
        <Text style={styles.big}>{gift.emoji}</Text>
        <Text style={styles.title}>{gift.name}</Text>
        <Text style={[styles.rarity, { color: RARITY_COLORS[gift.rarity] }]}>{gift.rarity}</Text>
        <Text style={styles.hint}>It&apos;s waiting in your home&apos;s storage.</Text>
        <Pressable onPress={() => router.back()} style={styles.button}>
          <Text style={styles.buttonLabel}>Nice!</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.big}>🎁</Text>
      {available ? (
        <Pressable onPress={openGift} style={styles.button}>
          <Text style={styles.buttonLabel}>Open your daily gift</Text>
        </Pressable>
      ) : (
        <Text style={styles.hint}>Hit your daily goal to earn today&apos;s gift.</Text>
      )}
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
  },
  big: {
    fontSize: 96,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
  },
  rarity: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  hint: {
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    marginTop: spacing.md,
  },
  buttonLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
