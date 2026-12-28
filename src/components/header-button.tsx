import { Pressable, type PressableProps, StyleSheet, Text } from 'react-native';

import { colors, fonts, radius, spacing } from './theme';

interface HeaderButtonProps extends PressableProps {
  label: string;
}

export function HeaderButton({ label, ...pressableProps }: HeaderButtonProps) {
  return (
    <Pressable
      hitSlop={6}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      {...pressableProps}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 36,
    height: 36,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  label: {
    fontFamily: fonts.extrabold,
    fontSize: 15,
    color: colors.primary,
  },
});
