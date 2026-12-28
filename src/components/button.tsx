import { StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { PressableScale } from './pressable-scale';
import { colors, fonts, radius, spacing } from './theme';

type Variant = 'primary' | 'success' | 'danger' | 'gold' | 'secondary';

const VARIANTS: Record<Variant, { background: string; ledge: string; text: string }> = {
  primary: { background: colors.primary, ledge: colors.primaryDark, text: colors.onColor },
  success: { background: colors.success, ledge: colors.successDark, text: colors.background },
  danger: { background: colors.danger, ledge: colors.dangerDark, text: colors.onColor },
  gold: { background: colors.gold, ledge: colors.goldDark, text: colors.background },
  secondary: { background: colors.surface, ledge: colors.border, text: colors.primary },
};

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** A chunky, colorful button with a 3D ledge under it. */
export function Button({ label, onPress, variant = 'primary', disabled, style }: ButtonProps) {
  const look = VARIANTS[variant];

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        { backgroundColor: look.background, boxShadow: `0 4px 0 ${look.ledge}` },
        variant === 'secondary' && styles.outlined,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text style={[styles.label, { color: look.text }]}>{label}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: radius.md,
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  outlined: {
    borderWidth: 2,
    borderColor: colors.border,
  },
  disabled: {
    opacity: 0.45,
  },
  label: {
    fontFamily: fonts.extrabold,
    fontSize: 16,
    letterSpacing: 0.3,
  },
});
