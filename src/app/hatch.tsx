import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, spacing } from '@/components/theme';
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
    <View style={styles.container}>
      <Text style={styles.heading}>Who is inside?</Text>
      <View style={styles.speciesRow}>
        {SPECIES_IDS.map((id) => (
          <Pressable
            key={id}
            onPress={() => setSpecies(id)}
            style={[styles.speciesOption, species === id && styles.selected]}
          >
            <Text style={styles.speciesEmoji}>{SPECIES[id].stages[0]}</Text>
            <Text style={styles.speciesName}>{SPECIES[id].name}</Text>
          </Pressable>
        ))}
      </View>

      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Name your companion"
        style={styles.input}
      />

      <Pressable
        onPress={hatch}
        disabled={!isValid}
        style={[styles.button, !isValid && styles.disabled]}
      >
        <Text style={styles.buttonLabel}>Hatch</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.xl,
    gap: spacing.xl,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  speciesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  speciesOption: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: {
    borderColor: colors.primary,
  },
  speciesEmoji: {
    fontSize: 48,
  },
  speciesName: {
    color: colors.text,
    fontWeight: '600',
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: 16,
    color: colors.text,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: spacing.md,
    alignItems: 'center',
  },
  disabled: {
    opacity: 0.4,
  },
  buttonLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
