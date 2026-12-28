import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Chip } from '@/components/chip';
import { PressableScale } from '@/components/pressable-scale';
import { SectionHeader } from '@/components/section-header';
import { colors, fonts, radius, spacing, type } from '@/components/theme';
import { exportBackup, importBackup } from '@/db/backup';
import { updateSettings } from '@/db/settings';
import type { VibrationSetting } from '@/game/milestones';
import { useSettings } from '@/hooks/use-settings';
import { useAdvanceDay, useToday } from '@/hooks/use-today';
import { pickBackupFile, shareBackupFile } from '@/services/backup-file';
import { vibrate } from '@/services/haptics';
import { requestNotificationPermission } from '@/services/notifications';

const VIBRATION_OPTIONS: { value: VibrationSetting; label: string; description: string }[] = [
  {
    value: 'all',
    label: 'Every task',
    description: 'A light tap for each task, bigger buzzes for milestones.',
  },
  {
    value: 'milestones',
    label: 'Milestones',
    description: 'Only for streaks, daily goals and level ups.',
  },
  { value: 'off', label: 'Off', description: 'No vibrations.' },
];

export default function SettingsScreen() {
  const today = useToday();
  const settings = useSettings();
  const advanceDay = useAdvanceDay();

  if (!settings) return null;

  async function toggleReminder(
    key: 'morningReminder' | 'eveningReminder' | 'choreReminders',
    enabled: boolean,
  ) {
    if (enabled && !(await requestNotificationPermission())) {
      Alert.alert(
        'Notifications are off',
        'Allow notifications for DoStuff in your phone settings to get reminders.',
      );
      return;
    }
    updateSettings({ [key]: enabled });
  }

  function chooseVibration(value: VibrationSetting) {
    updateSettings({ vibration: value });
    vibrate(value === 'all' ? 'tap' : value === 'milestones' ? 'celebrate' : 'none');
  }

  function confirmRestore() {
    Alert.alert(
      'Restore from backup?',
      'This replaces all your tasks, history, companion and home with the backup.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Choose file', style: 'destructive', onPress: restore },
      ],
    );
  }

  async function restore() {
    const json = await pickBackupFile();
    if (json === null) return;
    try {
      importBackup(json);
      Alert.alert('Restored', 'Your data has been restored from the backup.');
    } catch (error) {
      Alert.alert('Could not restore', error instanceof Error ? error.message : String(error));
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.section}>
        <SectionHeader title="Notifications" />
        <Card>
          <ReminderRow
            icon="☀️"
            tint={colors.goldSoft}
            title="Morning plan"
            description="What's due today, if anything is."
            enabled={settings.morningReminder}
            minutes={settings.morningMinutes}
            onToggle={(enabled) => toggleReminder('morningReminder', enabled)}
            onChangeTime={(minutes) => updateSettings({ morningMinutes: minutes })}
          />
          <View style={styles.divider} />
          <ReminderRow
            icon="🔥"
            tint={colors.overdueSoft}
            title="Streak reminder"
            description="Only on days you haven't finished anything yet."
            enabled={settings.eveningReminder}
            minutes={settings.eveningMinutes}
            onToggle={(enabled) => toggleReminder('eveningReminder', enabled)}
            onChangeTime={(minutes) => updateSettings({ eveningMinutes: minutes })}
          />
          <View style={styles.divider} />
          <View style={styles.row}>
            <RowIcon icon="🧰" tint={colors.freezeSoft} />
            <View style={styles.rowText}>
              <Text style={styles.title}>Chore alerts</Text>
              <Text style={styles.caption}>
                A heads-up at the morning time when a chore that repeats every 2+ weeks is due.
              </Text>
            </View>
            <Switch
              value={settings.choreReminders}
              onValueChange={(enabled) => toggleReminder('choreReminders', enabled)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.surface}
            />
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Vibration" />
        <Card>
          <View style={styles.row}>
            <RowIcon icon="📳" tint={colors.primarySoft} />
            <View style={styles.rowText}>
              <Text style={styles.title}>Haptics</Text>
              <Text style={styles.caption}>Tap an option to feel it.</Text>
            </View>
          </View>
          <View style={styles.chips}>
            {VIBRATION_OPTIONS.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                selected={settings.vibration === option.value}
                onPress={() => chooseVibration(option.value)}
              />
            ))}
          </View>
          <Text style={styles.caption}>
            {VIBRATION_OPTIONS.find((option) => option.value === settings.vibration)?.description}
          </Text>
        </Card>
      </View>

      {__DEV__ && (
        <View style={styles.section}>
          <SectionHeader title="Testing" />
          <Card>
            <View style={styles.row}>
              <RowIcon icon="⏩" tint={colors.primarySoft} />
              <View style={styles.rowText}>
                <Text style={styles.title}>Pretend it&apos;s tomorrow</Text>
                <Text style={styles.caption}>
                  Today is {today}. Development builds only. Restarting the app resets it.
                </Text>
              </View>
            </View>
            <Button label="Day +1" variant="secondary" onPress={advanceDay} />
          </Card>
        </View>
      )}

      <View style={styles.section}>
        <SectionHeader title="Backup" />
        <Card>
          <View style={styles.row}>
            <RowIcon icon="💾" tint={colors.successSoft} />
            <View style={styles.rowText}>
              <Text style={styles.title}>Keep your progress safe</Text>
              <Text style={styles.caption}>
                Your data lives only on this phone. Save a backup to Drive, email or anywhere else.
              </Text>
            </View>
          </View>
          <Button label="Export backup" onPress={() => shareBackupFile(exportBackup(), today)} />
          <Button label="Restore from backup" variant="secondary" onPress={confirmRestore} />
        </Card>
      </View>
    </ScrollView>
  );
}

function RowIcon({ icon, tint }: { icon: string; tint: string }) {
  return (
    <View style={[styles.icon, { backgroundColor: tint }]}>
      <Text style={styles.iconText}>{icon}</Text>
    </View>
  );
}

interface ReminderRowProps {
  icon: string;
  tint: string;
  title: string;
  description: string;
  enabled: boolean;
  minutes: number;
  onToggle: (enabled: boolean) => void;
  onChangeTime: (minutes: number) => void;
}

function ReminderRow({
  icon,
  tint,
  title,
  description,
  enabled,
  minutes,
  onToggle,
  onChangeTime,
}: ReminderRowProps) {
  const time = new Date(2000, 0, 1, 0, minutes);

  function pickTime() {
    DateTimePickerAndroid.open({
      value: time,
      mode: 'time',
      onChange: (event, date) => {
        if (event.type === 'set' && date) onChangeTime(date.getHours() * 60 + date.getMinutes());
      },
    });
  }

  return (
    <View style={styles.row}>
      <RowIcon icon={icon} tint={tint} />
      <View style={styles.rowText}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.caption}>{description}</Text>
        <PressableScale
          onPress={pickTime}
          disabled={!enabled}
          hitSlop={spacing.sm}
          style={[styles.timePill, !enabled && styles.timePillDisabled]}
        >
          <Text style={[styles.time, !enabled && styles.timeDisabled]}>
            ⏰ {format(time, 'h:mm a')}
          </Text>
        </PressableScale>
      </View>
      <Switch
        value={enabled}
        onValueChange={onToggle}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={colors.surface}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
  },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
  section: {
    gap: spacing.sm,
  },
  divider: {
    height: 1,
    marginLeft: 44 + spacing.md,
    backgroundColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 22,
  },
  title: {
    ...type.heading,
    color: colors.text,
  },
  caption: {
    ...type.caption,
    color: colors.muted,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  timePill: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  timePillDisabled: {
    backgroundColor: colors.surfaceAlt,
  },
  time: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
    color: colors.primary,
  },
  timeDisabled: {
    color: colors.muted,
  },
});
