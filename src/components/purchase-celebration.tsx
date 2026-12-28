import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';

import { colors, radius, spacing, type } from './theme';

const SHOW_FOR_MS = 2200;
const BURST = ['✨', '🪙', '🎉', '💥', '⭐', '🪙', '✨', '💫', '🪙', '🎊'];
const BURST_DISTANCE = 140;

export interface Purchase {
  /** Changes with every purchase, so buying the same thing twice celebrates twice. */
  id: number;
  name: string;
  line: string;
  glow: string;
  art: ReactNode;
}

interface PurchaseCelebrationProps {
  purchase: Purchase;
  onDone: () => void;
}

/** A full-screen pop for something just bought. Tap anywhere, or wait, to close it. */
export function PurchaseCelebration({ purchase, onDone }: PurchaseCelebrationProps) {
  useEffect(() => {
    const timer = setTimeout(onDone, SHOW_FOR_MS);
    return () => clearTimeout(timer);
  }, [purchase.id, onDone]);

  return (
    <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut} style={styles.backdrop}>
      <Pressable style={styles.fill} onPress={onDone}>
        <View style={styles.center}>
          {BURST.map((emoji, index) => (
            <Particle key={index} emoji={emoji} angle={(index / BURST.length) * 2 * Math.PI} />
          ))}
          <Animated.View
            entering={ZoomIn.springify().damping(9)}
            style={[styles.halo, { boxShadow: `0 0 60px 16px ${purchase.glow}` }]}
          >
            {purchase.art}
          </Animated.View>
        </View>
        <Animated.Text entering={FadeInDown.delay(200).springify()} style={styles.name}>
          {purchase.name}
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(320).springify()} style={styles.line}>
          {purchase.line}
        </Animated.Text>
      </Pressable>
    </Animated.View>
  );
}

interface ParticleProps {
  emoji: string;
  angle: number;
}

function Particle({ emoji, angle }: ParticleProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(withDelay(80, withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) })));
  }, [progress]);

  const style = useAnimatedStyle(() => {
    const t = progress.get();
    return {
      opacity: 1 - t * t,
      transform: [
        { translateX: Math.cos(angle) * BURST_DISTANCE * t },
        { translateY: Math.sin(angle) * BURST_DISTANCE * t },
        { scale: 0.6 + t * 0.8 },
      ],
    };
  });

  return <Animated.Text style={[styles.particle, style]}>{emoji}</Animated.Text>;
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(8, 4, 18, 0.82)',
  },
  fill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  halo: {
    width: 150,
    height: 150,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  particle: {
    position: 'absolute',
    fontSize: 28,
  },
  name: {
    ...type.title,
    color: colors.onColor,
    textAlign: 'center',
  },
  line: {
    ...type.body,
    color: colors.muted,
    textAlign: 'center',
  },
});
