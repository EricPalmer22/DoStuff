import { Stack, useLocalSearchParams } from 'expo-router';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { Mood } from '@/game/companion';
import { fill, pick } from '@/copy/say';
import { moodTags, screens } from '@/copy/voice';
import { EmptyState } from '@/components/empty-state';
import { ProgressBar } from '@/components/progress-bar';
import { RoomView } from '@/components/room';
import { colors, fonts, gradients, radius, shadows, spacing, type } from '@/components/theme';
import { DEFAULT_LOOK } from '@/game/room-styles';
import { useRemote } from '@/hooks/use-remote';
import { useToday } from '@/hooks/use-today';
import { api } from '@/services/api';
import { creatureOf, pointsToday } from '@/social/describe';

export default function FriendHomeScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const today = useToday();
  const { data: member, error, loading, refresh } = useRemote(() => api.member(userId));
  const snapshot = member?.snapshot;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
    >
      <Stack.Screen options={{ title: member ? `${member.displayName}'s home` : 'Friend' }} />
      {error && <Text style={styles.error}>Can&apos;t reach the server: {error}</Text>}
      {member && !snapshot && (
        <EmptyState
          emoji="🥚"
          title="Nothing to see yet"
          message={`${member.displayName}'s home shows up once their app has synced.`}
        />
      )}

      {snapshot && (
        <>
          <View style={styles.stats}>
            <Stat label="Streak" value={`🔥 ${snapshot.streak}`} />
            <Stat label="Best" value={`🏅 ${snapshot.longestStreak}`} />
            <Stat label="Level" value={`⭐ ${snapshot.level}`} />
          </View>

          <View style={styles.goal}>
            <Text style={styles.goalLabel}>
              Today: {pointsToday(snapshot, today)} / {snapshot.dailyGoal} points
            </Text>
            <ProgressBar
              fraction={pointsToday(snapshot, today) / snapshot.dailyGoal}
              fill={gradients.success}
            />
          </View>

          <View style={styles.roomFrame}>
            <RoomView
              creature={creatureOf(snapshot)}
              happy={
                snapshot.companion?.mood === 'thriving' || snapshot.companion?.mood === 'happy'
              }
              items={snapshot.room}
              clutter={snapshot.clutter}
              look={snapshot.look ?? DEFAULT_LOOK}
            />
          </View>
          {snapshot.companion && (
            <Text style={styles.caption}>
              {fill(screens.friendMood, {
                name: snapshot.companion.name,
                mood: pick(
                  moodTags[snapshot.companion.mood as Mood] ?? [snapshot.companion.mood],
                  snapshot.day,
                ),
              })}
            </Text>
          )}
        </>
      )}
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  error: {
    ...type.caption,
    color: colors.danger,
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  statValue: {
    fontFamily: fonts.black,
    fontSize: 20,
    color: colors.text,
  },
  statLabel: {
    ...type.label,
    color: colors.muted,
  },
  goal: {
    gap: spacing.sm,
  },
  goalLabel: {
    ...type.caption,
    color: colors.muted,
  },
  roomFrame: {
    padding: spacing.sm,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  caption: {
    ...type.caption,
    color: colors.muted,
    textAlign: 'center',
  },
});
