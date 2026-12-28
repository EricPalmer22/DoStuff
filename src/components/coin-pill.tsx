import { StyleSheet, Text, View } from 'react-native';

import { useCoins } from '@/hooks/use-inventory';

import { colors, fonts, gradients, radius, spacing } from './theme';

export function CoinPill() {
  const coins = useCoins();

  return (
    <View style={styles.pill}>
      <Text style={styles.text}>🪙 {coins}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    backgroundImage: gradients.gold,
    borderRadius: radius.pill,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md + 2,
    boxShadow: `0 3px 0 ${colors.goldDark}`,
  },
  text: {
    fontFamily: fonts.black,
    fontSize: 17,
    color: colors.background,
  },
});
