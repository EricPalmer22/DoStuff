import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  Nunito_900Black,
  useFonts,
} from '@expo-google-fonts/nunito';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, Text, View } from 'react-native';

import { CelebrationToast } from '@/components/celebration-toast';
import { colors, fonts } from '@/components/theme';
import { db } from '@/db/client';
import migrations from '@/db/migrations/migrations';
import { useReminderSync } from '@/hooks/use-reminder-sync';
import { useSocialSync } from '@/hooks/use-social-sync';
import { useTrophyAwards } from '@/hooks/use-trophy-awards';
import { useWidgetSync } from '@/hooks/use-widget-sync';
import { TodayProvider } from '@/hooks/use-today';
import { configureNotifications } from '@/services/notifications';

configureNotifications();

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);
  const [fontsLoaded, fontError] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Nunito_900Black,
  });

  if (error) {
    return (
      <View style={styles.centered}>
        <Text>Database setup failed: {error.message}</Text>
      </View>
    );
  }
  if (!success || (!fontsLoaded && !fontError)) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <TodayProvider>
        <BackgroundSync />
        <Stack
          screenOptions={{
            contentStyle: { backgroundColor: colors.background },
            headerStyle: { backgroundColor: colors.background },
            headerShadowVisible: false,
            headerTintColor: colors.text,
            headerTitleStyle: { fontFamily: fonts.extrabold, fontSize: 20 },
            animation: 'slide_from_right',
          }}
        >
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
          <Stack.Screen name="friends/index" options={{ title: 'Friends' }} />
          <Stack.Screen name="join/[code]" options={{ title: 'Invite' }} />
          <Stack.Screen name="welcome" options={{ headerShown: false }} />
        </Stack>
        <CelebrationToast />
        <StatusBar style="light" />
      </TodayProvider>
    </GestureHandlerRootView>
  );
}

/** Keeps what is derived from the data in step with it: reminders, widget, trophies, friends. */
function BackgroundSync() {
  useReminderSync();
  useWidgetSync();
  useTrophyAwards();
  useSocialSync();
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
