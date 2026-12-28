import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, Text, View } from 'react-native';

import { CelebrationToast } from '@/components/celebration-toast';
import { colors } from '@/components/theme';
import { db } from '@/db/client';
import migrations from '@/db/migrations/migrations';
import { useReminderSync } from '@/hooks/use-reminder-sync';
import { useWidgetSync } from '@/hooks/use-widget-sync';
import { TodayProvider } from '@/hooks/use-today';
import { configureNotifications } from '@/services/notifications';

configureNotifications();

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
    <GestureHandlerRootView style={styles.root}>
      <TodayProvider>
        <BackgroundSync />
        <Stack screenOptions={{ contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="index" options={{ title: 'Today' }} />
          <Stack.Screen name="tasks/index" options={{ title: 'All tasks' }} />
          <Stack.Screen name="tasks/new" options={{ title: 'New task' }} />
          <Stack.Screen name="tasks/templates" options={{ title: 'Task templates' }} />
          <Stack.Screen name="tasks/[id]" options={{ title: 'Edit task' }} />
          <Stack.Screen name="hatch" options={{ title: 'Hatch', presentation: 'modal' }} />
          <Stack.Screen name="home" options={{ title: 'Home' }} />
          <Stack.Screen name="shop" options={{ title: 'Shop' }} />
          <Stack.Screen name="collection" options={{ title: 'Collection' }} />
          <Stack.Screen name="gift" options={{ title: 'Daily gift', presentation: 'modal' }} />
          <Stack.Screen name="settings" options={{ title: 'Settings' }} />
          <Stack.Screen name="stats" options={{ title: 'Stats' }} />
          <Stack.Screen name="welcome" options={{ title: 'Welcome', headerBackVisible: false }} />
        </Stack>
        <CelebrationToast />
      </TodayProvider>
    </GestureHandlerRootView>
  );
}

/** Keeps things outside the app (reminders, the home screen widget) in step with its data. */
function BackgroundSync() {
  useReminderSync();
  useWidgetSync();
  return null;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
