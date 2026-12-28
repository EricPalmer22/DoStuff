import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/components/theme';
import { db } from '@/db/client';
import migrations from '@/db/migrations/migrations';
import { TodayProvider } from '@/hooks/use-today';

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);

  if (error) {
    return (
      <View style={styles.centered}>
        <Text>Database setup failed: {error.message}</Text>
      </View>
    );
  }
  if (!success) return null;

  return (
    <TodayProvider>
      <Stack screenOptions={{ contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="index" options={{ title: 'Today' }} />
        <Stack.Screen name="tasks/index" options={{ title: 'All tasks' }} />
        <Stack.Screen name="tasks/new" options={{ title: 'New task' }} />
        <Stack.Screen name="tasks/[id]" options={{ title: 'Edit task' }} />
        <Stack.Screen name="hatch" options={{ title: 'Hatch', presentation: 'modal' }} />
      </Stack>
    </TodayProvider>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
