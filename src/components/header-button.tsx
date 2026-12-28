import { Pressable, type PressableProps, StyleSheet, Text } from 'react-native';

import { colors } from './theme';

interface HeaderButtonProps extends PressableProps {
  label: string;
}

export function HeaderButton({ label, ...pressableProps }: HeaderButtonProps) {
  return (
    <Pressable hitSlop={8} {...pressableProps}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  label: {
    color: colors.primary,
    fontSize: 16,
  },
});
