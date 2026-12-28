import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { EmptyState } from '@/components/empty-state';
import { PressableScale } from '@/components/pressable-scale';
import { SectionHeader } from '@/components/section-header';
import { TextField } from '@/components/text-field';
import { colors, fonts, radius, spacing, type } from '@/components/theme';
import { saveAccount, signOut } from '@/db/account';
import type { Account } from '@/db/schema';
import { updateSettings } from '@/db/settings';
import { useAccount } from '@/hooks/use-account';
import { useRemote } from '@/hooks/use-remote';
import { useSettings } from '@/hooks/use-settings';
import { api } from '@/services/api';

export default function FriendsScreen() {
  const { account, loaded } = useAccount();
  if (!loaded) return null;
  return account ? <Groups account={account} /> : <CreateProfile />;
}

function CreateProfile() {
  const [name, setName] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [busy, setBusy] = useState(false);

  async function create() {
    setBusy(true);
    try {
      const created = await api.register(name.trim());
      saveAccount({ ...created, displayName: name.trim() });
      Alert.alert(
        'Save your recovery code',
        `${created.recoveryCode}\n\nYou'll need it to keep your profile if you switch phones. You can see it again on this screen.`,
      );
    } catch (error) {
      Alert.alert('Could not create your profile', (error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function recover() {
    setBusy(true);
    try {
      const recovered = await api.recover(recoveryCode.trim());
      saveAccount({ ...recovered, recoveryCode: recoveryCode.trim().toUpperCase() });
    } catch (error) {
      Alert.alert('Could not restore your profile', (error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <EmptyState
        emoji="👥"
        title="Play with friends"
        message="Make a group, invite friends with a code, then visit each other's homes and cheer each other on. Your task titles stay private unless you choose to share them."
      />
      <Card>
        <Text style={styles.label}>Your name</Text>
        <TextField value={name} onChangeText={setName} placeholder="What friends call you" />
        <Button
          label="Create my profile"
          onPress={create}
          disabled={busy || name.trim().length === 0}
        />
      </Card>
      <Card>
        <Text style={styles.label}>Switching phones?</Text>
        <TextField
          value={recoveryCode}
          onChangeText={setRecoveryCode}
          placeholder="Recovery code"
          autoCapitalize="characters"
        />
        <Button
          label="Restore my profile"
          variant="secondary"
          onPress={recover}
          disabled={busy || recoveryCode.trim().length === 0}
        />
      </Card>
    </ScrollView>
  );
}

function Groups({ account }: { account: Account }) {
  const settings = useSettings();
  const { data: groups, error, loading, refresh } = useRemote(api.groups);
  const [newGroup, setNewGroup] = useState('');
  const [inviteCode, setInviteCode] = useState('');

  async function create() {
    try {
      const group = await api.createGroup(newGroup.trim());
      setNewGroup('');
      router.push(`/friends/${group.id}`);
    } catch (error) {
      Alert.alert('Could not create the group', (error as Error).message);
    }
  }

  async function join() {
    try {
      const group = await api.joinGroup(inviteCode.trim());
      setInviteCode('');
      router.push(`/friends/${group.id}`);
    } catch (error) {
      Alert.alert('Could not join', (error as Error).message);
    }
  }

  function confirmSignOut() {
    Alert.alert(
      'Sign out of your profile?',
      'Friends will keep seeing your last update. Use your recovery code to sign back in.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign out', style: 'destructive', onPress: signOut },
      ],
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
    >
      <View style={styles.section}>
        <SectionHeader title="Your groups" />
        {error && <Text style={styles.error}>Can&apos;t reach the server: {error}</Text>}
        {groups?.length === 0 && (
          <Text style={styles.caption}>No groups yet. Make one or join with a code below.</Text>
        )}
        {groups?.map((group, index) => (
          <Animated.View key={group.id} entering={FadeInDown.delay(index * 40)}>
            <PressableScale
              onPress={() => router.push(`/friends/${group.id}`)}
              style={styles.groupRow}
            >
              <Text style={styles.groupEmoji}>🏘️</Text>
              <View style={styles.groupText}>
                <Text style={styles.groupName}>{group.name}</Text>
                <Text style={styles.caption}>
                  {group.memberCount} {group.memberCount === 1 ? 'member' : 'members'}
                </Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </PressableScale>
          </Animated.View>
        ))}
      </View>

      <Card>
        <Text style={styles.label}>New group</Text>
        <TextField value={newGroup} onChangeText={setNewGroup} placeholder="Group name" />
        <Button label="Create group" onPress={create} disabled={newGroup.trim().length === 0} />
      </Card>
      <Card>
        <Text style={styles.label}>Join a group</Text>
        <TextField
          value={inviteCode}
          onChangeText={setInviteCode}
          placeholder="Invite code"
          autoCapitalize="characters"
          maxLength={6}
        />
        <Button
          label="Join"
          variant="secondary"
          onPress={join}
          disabled={inviteCode.trim().length !== 6}
        />
      </Card>

      <View style={styles.section}>
        <SectionHeader title="Your profile" />
        <Card>
          <Text style={styles.groupName}>{account.displayName}</Text>
          <View style={styles.settingRow}>
            <View style={styles.groupText}>
              <Text style={styles.settingTitle}>Share task titles</Text>
              <Text style={styles.caption}>
                Off: friends see &quot;finished a Household task&quot;. On: they see the title.
              </Text>
            </View>
            <Switch
              value={settings?.shareTaskTitles ?? false}
              onValueChange={(shareTaskTitles) => updateSettings({ shareTaskTitles })}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.surface}
            />
          </View>
          <Button
            label="Show recovery code"
            variant="secondary"
            onPress={() =>
              Alert.alert('Recovery code', account.recoveryCode ?? 'Not saved on this phone.')
            }
          />
          <Button label="Sign out" variant="secondary" onPress={confirmSignOut} />
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  section: {
    gap: spacing.sm,
  },
  label: {
    ...type.label,
    color: colors.muted,
  },
  caption: {
    ...type.caption,
    color: colors.muted,
  },
  error: {
    ...type.caption,
    color: colors.danger,
  },
  groupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  groupEmoji: {
    fontSize: 32,
  },
  groupText: {
    flex: 1,
    gap: 2,
  },
  groupName: {
    ...type.heading,
    color: colors.text,
  },
  chevron: {
    fontFamily: fonts.black,
    fontSize: 24,
    color: colors.muted,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  settingTitle: {
    ...type.body,
    color: colors.text,
  },
});
