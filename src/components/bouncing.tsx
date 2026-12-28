import { useEffect, type PropsWithChildren } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

interface BouncingProps extends PropsWithChildren {
  active: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Gently hops its children up and down while active. */
export function Bouncing({ active, style, children }: BouncingProps) {
  const offset = useSharedValue(0);

  useEffect(() => {
    offset.set(
      active
        ? withRepeat(
            withSequence(withTiming(-6, { duration: 400 }), withTiming(0, { duration: 400 })),
            -1,
          )
        : withTiming(0),
    );
  }, [active, offset]);

  const hopStyle = useAnimatedStyle(() => ({ transform: [{ translateY: offset.get() }] }));

  return <Animated.View style={[style, hopStyle]}>{children}</Animated.View>;
}
