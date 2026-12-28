import { StyleSheet, Text } from 'react-native';

import { PressableScale } from './pressable-scale';
import { colors, fonts, radius, spacing } from './theme';

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export function Chip({ label, selected, onPress }: ChipProps) {
  return (
    <PressableScale onPress={onPress} style={[styles.chip, selected && styles.selected]}>
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md + 2,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    boxShadow: `0 3px 0 ${colors.primaryDark}`,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.text,
  },
  selectedLabel: {
    color: colors.onColor,
  },
});
