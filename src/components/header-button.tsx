import { Pressable, type PressableProps, StyleSheet, Text } from 'react-native';

import { colors, fonts, radius, spacing } from './theme';

interface HeaderButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
}

export function HeaderButton({ label, ...pressableProps }: HeaderButtonProps) {
  return (
    // Props go first: <Link asChild> passes its own `style` (often undefined), which must not
    // replace this one.
    <Pressable
      {...pressableProps}
      hitSlop={4}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 72,
    height: 52,
    paddingHorizontal: spacing.md,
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
    fontSize: 26,
    color: colors.primary,
  },
});
