import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { spacing } from '@/components/theme';
import { useAccount } from '@/hooks/use-account';
import { api } from '@/services/api';

/** Opened from an invite link: https://dostuff.kandimaker.com/join/<code> or dostuff://join/<code>. */
export default function JoinScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const { account, loaded } = useAccount();
  const [joining, setJoining] = useState(false);

  async function join() {
    setJoining(true);
    try {
      const group = await api.joinGroup(code);
      router.replace(`/friends/${group.id}`);
    } catch (error) {
      Alert.alert('Could not join', (error as Error).message);
      setJoining(false);
    }
  }

  if (!loaded) return null;

  return (
    <View style={styles.container}>
      <EmptyState
        emoji="💌"
        title="You're invited!"
        message={
          account
            ? `Join the group with code ${code.toUpperCase()}?`
            : 'Make a profile on the Friends screen first, then open the invite again.'
        }
      />
      {account ? (
        <Button label="Join group" onPress={join} disabled={joining} />
      ) : (
        <Button label="Go to Friends" onPress={() => router.replace('/friends')} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.lg,
  },
});
