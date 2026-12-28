import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Alert, RefreshControl, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import type { Activity, Member } from '@shared/social';

import { cheerEmoji, screens } from '@/copy/voice';
import { Button } from '@/components/button';
import { PressableScale } from '@/components/pressable-scale';
import { ProgressBar } from '@/components/progress-bar';
import { SectionHeader } from '@/components/section-header';
import { colors, fonts, gradients, radius, shadows, spacing, type } from '@/components/theme';
import { API_URL } from '@/config/social';
import { useAccount } from '@/hooks/use-account';
import { useRemote } from '@/hooks/use-remote';
import { useToday } from '@/hooks/use-today';
import { api } from '@/services/api';
import { creatureOf, describeActivity, pointsToday } from '@/social/describe';

export default function GroupScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const { account } = useAccount();
  const group = useRemote(() => api.group(groupId));
  const feed = useRemote(() => api.feed(groupId));
  const detail = group.data;

  function refresh() {
    group.refresh();
    feed.refresh();
  }

  async function toggleCheer(activity: Activity) {
    try {
      await (activity.cheeredByMe ? api.uncheer(activity.id) : api.cheer(activity.id));
      feed.refresh();
    } catch (error) {
      Alert.alert('Could not cheer', (error as Error).message);
    }
  }

  function invite() {
    if (!detail) return;
    const { name, inviteCode } = detail.group;
    Share.share({
      message: `Join my DoStuff group "${name}"! ${API_URL}/join/${inviteCode}`,
    });
  }

  function confirmLeave() {
    Alert.alert('Leave this group?', 'You can rejoin later with the invite code.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Leave',
        style: 'destructive',
        onPress: async () => {
          await api.leaveGroup(groupId);
          router.back();
        },
      },
    ]);
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={group.loading || feed.loading} onRefresh={refresh} />
      }
    >
      <Stack.Screen options={{ title: detail?.group.name ?? 'Group' }} />
      {(group.error || feed.error) && (
        <Text style={styles.error}>Can&apos;t reach the server: {group.error ?? feed.error}</Text>
      )}

      {detail && (
        <PressableScale onPress={invite} style={styles.invite}>
          <Text style={styles.inviteLabel}>Invite code</Text>
          <Text style={styles.inviteCode}>{detail.group.inviteCode}</Text>
          <Text style={styles.inviteHint}>Tap to share it with friends</Text>
        </PressableScale>
      )}

      {detail && (
        <View style={styles.section}>
          <SectionHeader title="Members" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.members}>
              {detail.members.map((member) => (
                <MemberCard
                  key={member.userId}
                  member={member}
                  isMe={member.userId === account?.userId}
                />
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      <View style={styles.section}>
        <SectionHeader title="This week" />
        {feed.data?.length === 0 && <Text style={styles.caption}>{screens.feedEmpty}</Text>}
        {feed.data?.map((activity, index) => (
          <Animated.View
            key={activity.id}
            entering={FadeInDown.delay(index * 30)}
            style={styles.activity}
          >
            <Text style={styles.activityText}>
              <Text style={styles.activityName}>{activity.displayName} </Text>
              {describeActivity(activity)}
            </Text>
            <PressableScale
              onPress={() => toggleCheer(activity)}
              disabled={activity.userId === account?.userId}
              style={[styles.cheer, activity.cheeredByMe && styles.cheered]}
            >
              <Text style={styles.cheerLabel}>
                {cheerEmoji} {activity.cheerCount || ''}
              </Text>
            </PressableScale>
          </Animated.View>
        ))}
      </View>

      <Button label="Leave group" variant="secondary" onPress={confirmLeave} />
    </ScrollView>
  );
}

function MemberCard({ member, isMe }: { member: Member; isMe: boolean }) {
  const today = useToday();
  const snapshot = member.snapshot;

  return (
    <PressableScale
      onPress={() => router.push(`/friends/member/${member.userId}`)}
      disabled={isMe}
      style={styles.member}
    >
      <Text style={styles.memberCreature}>{creatureOf(snapshot)}</Text>
      <Text style={styles.memberName} numberOfLines={1}>
        {isMe ? 'You' : member.displayName}
      </Text>
      <Text style={styles.memberStreak}>🔥 {snapshot?.streak ?? 0}</Text>
      <ProgressBar
        fraction={snapshot ? pointsToday(snapshot, today) / snapshot.dailyGoal : 0}
        fill={gradients.success}
        height={6}
      />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.xl,
  },
  section: {
    gap: spacing.sm,
  },
  caption: {
    ...type.caption,
    color: colors.muted,
  },
  error: {
    ...type.caption,
    color: colors.danger,
  },
  invite: {
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundImage: gradients.hero,
    ...shadows.raised,
  },
  inviteLabel: {
    ...type.label,
    color: colors.onColor,
    opacity: 0.85,
  },
  inviteCode: {
    ...type.display,
    letterSpacing: 6,
    color: colors.onColor,
  },
  inviteHint: {
    ...type.caption,
    color: colors.onColor,
    opacity: 0.85,
  },
  members: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  member: {
    width: 104,
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  memberCreature: {
    fontSize: 40,
  },
  memberName: {
    ...type.body,
    color: colors.text,
  },
  memberStreak: {
    fontFamily: fonts.extrabold,
    fontSize: 13,
    color: colors.streak,
  },
  activity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  activityText: {
    ...type.body,
    flex: 1,
    color: colors.muted,
  },
  activityName: {
    fontFamily: fonts.extrabold,
    color: colors.text,
  },
  cheer: {
    minWidth: 52,
    alignItems: 'center',
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  cheered: {
    backgroundColor: colors.primary,
  },
  cheerLabel: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
    color: colors.text,
  },
});
