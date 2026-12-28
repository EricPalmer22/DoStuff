import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { colors, radius } from './theme';

interface ProgressBarProps {
  /** 0 to 1. */
  fraction: number;
  /** A CSS gradient from `gradients`. */
  fill: string;
  height?: number;
}

/** A rounded track whose gradient fill springs to its new length. */
export function ProgressBar({ fraction, fill, height = 12 }: ProgressBarProps) {
  const width = useSharedValue(0);

  useEffect(() => {
    width.set(withSpring(Math.min(1, Math.max(0, fraction)), { duration: 700 }));
  }, [fraction, width]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${width.get() * 100}%` }));

  return (
    <View style={[styles.track, { height }]}>
      <Animated.View style={[styles.fill, { backgroundImage: fill }, fillStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
