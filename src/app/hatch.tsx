import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { screens } from '@/copy/voice';
import { Button } from '@/components/button';
import { PressableScale } from '@/components/pressable-scale';
import { colors, fonts, gradients, radius, shadows, spacing, type } from '@/components/theme';
import { hatchCompanion } from '@/db/companion';
import { SPECIES, type SpeciesId } from '@/game/companion';
import { useToday } from '@/hooks/use-today';

const SPECIES_IDS = Object.keys(SPECIES) as SpeciesId[];

export default function HatchScreen() {
  const today = useToday();
  const [species, setSpecies] = useState<SpeciesId | null>(null);
  const [name, setName] = useState('');
  const isValid = species !== null && name.trim() !== '';

  function hatch() {
    if (!isValid) return;
    hatchCompanion(species, name.trim(), today);
    router.back();
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <View style={styles.hero}>
        <WobblingEgg />
        <Text style={styles.heading}>{screens.hatchTitle}</Text>
        <Text style={styles.subheading}>{screens.hatchSubtitle}</Text>
      </View>

      <View style={styles.speciesRow}>
        {SPECIES_IDS.map((id, index) => (
          <Animated.View
            key={id}
            entering={FadeInDown.delay(150 + index * 90).springify()}
            style={styles.speciesSlot}
          >
            <SpeciesCard id={id} selected={species === id} onPress={() => setSpecies(id)} />
          </Animated.View>
        ))}
      </View>

      <View style={styles.nameField}>
        <Text style={styles.label}>Name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Name your companion"
          placeholderTextColor={colors.muted}
          style={styles.input}
        />
      </View>

      <Button label={screens.hatchButton} onPress={hatch} disabled={!isValid} />
    </ScrollView>
  );
}

function WobblingEgg() {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.set(
      withRepeat(
        withSequence(
          withTiming(-10, { duration: 120 }),
          withTiming(10, { duration: 120 }),
          withTiming(-6, { duration: 120 }),
          withTiming(0, { duration: 120 }),
          withTiming(0, { duration: 1400 }),
        ),
        -1,
      ),
    );
  }, [rotation]);

  const wobbleStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.get()}deg` }],
  }));

  return (
    <View style={styles.eggHalo}>
      <Animated.Text style={[styles.egg, wobbleStyle]}>🥚</Animated.Text>
      <Text style={[styles.sparkle, styles.sparkleLeft]}>✨</Text>
      <Text style={[styles.sparkle, styles.sparkleRight]}>✨</Text>
    </View>
  );
}

interface SpeciesCardProps {
  id: SpeciesId;
  selected: boolean;
  onPress: () => void;
}

function SpeciesCard({ id, selected, onPress }: SpeciesCardProps) {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.set(withSpring(selected ? 1.08 : 1, { duration: 400 }));
  }, [selected, scale]);

  const scaleStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <Animated.View style={scaleStyle}>
      <PressableScale onPress={onPress} style={[styles.speciesOption, selected && styles.selected]}>
        <Text style={styles.speciesEmoji}>{SPECIES[id].stages[0]}</Text>
        <Text style={[styles.speciesName, selected && styles.selectedName]}>
          {SPECIES[id].name}
        </Text>
        <Text style={styles.speciesStages}>{SPECIES[id].stages.slice(1).join(' ')}</Text>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundImage: gradients.backdrop,
  },
  container: {
    flexGrow: 1,
    padding: spacing.xl,
    gap: spacing.xl,
  },
  hero: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  eggHalo: {
    width: 150,
    height: 150,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    boxShadow: '0 0 0 10px rgba(180, 76, 255, 0.15), 0 0 40px rgba(180, 76, 255, 0.5)',
  },
  egg: {
    fontSize: 84,
  },
  sparkle: {
    position: 'absolute',
    fontSize: 24,
  },
  sparkleLeft: {
    top: 6,
    left: -4,
  },
  sparkleRight: {
    bottom: 10,
    right: -8,
  },
  heading: {
    ...type.display,
    color: colors.text,
    textAlign: 'center',
  },
  subheading: {
    ...type.body,
    color: colors.muted,
    textAlign: 'center',
  },
  speciesRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  speciesSlot: {
    flex: 1,
  },
  speciesOption: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 3,
    borderColor: 'transparent',
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
    boxShadow: `0 5px 0 ${colors.primaryDark}`,
  },
  speciesEmoji: {
    fontSize: 52,
  },
  speciesName: {
    ...type.heading,
    fontFamily: fonts.extrabold,
    color: colors.text,
  },
  selectedName: {
    color: colors.primary,
  },
  speciesStages: {
    fontSize: 14,
    opacity: 0.7,
  },
  nameField: {
    gap: spacing.sm,
  },
  label: {
    ...type.label,
    color: colors.muted,
    paddingHorizontal: spacing.xs,
  },
  input: {
    ...type.body,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    color: colors.text,
  },
});
