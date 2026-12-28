import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { Chip } from '@/components/chip';
import { colors, spacing } from '@/components/theme';
import { exportBackup, importBackup } from '@/db/backup';
import { updateSettings } from '@/db/settings';
import type { VibrationSetting } from '@/game/milestones';
import { useSettings } from '@/hooks/use-settings';
import { useToday } from '@/hooks/use-today';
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

  if (!settings) return null;

  async function toggleReminder(key: 'morningReminder' | 'eveningReminder', enabled: boolean) {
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
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.sectionTitle}>Notifications</Text>
      <View style={styles.card}>
        <ReminderRow
          title="Morning plan"
          description="What's due today, if anything is."
          enabled={settings.morningReminder}
          minutes={settings.morningMinutes}
          onToggle={(enabled) => toggleReminder('morningReminder', enabled)}
          onChangeTime={(minutes) => updateSettings({ morningMinutes: minutes })}
        />
        <View style={styles.divider} />
        <ReminderRow
          title="Streak reminder"
          description="Only on days you haven't finished anything yet."
          enabled={settings.eveningReminder}
          minutes={settings.eveningMinutes}
          onToggle={(enabled) => toggleReminder('eveningReminder', enabled)}
          onChangeTime={(minutes) => updateSettings({ eveningMinutes: minutes })}
        />
      </View>

      <Text style={styles.sectionTitle}>Vibration</Text>
      <View style={styles.card}>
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
        <Text style={styles.description}>
          {VIBRATION_OPTIONS.find((option) => option.value === settings.vibration)?.description}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Backup</Text>
      <View style={styles.card}>
        <Text style={styles.description}>
          Your data lives only on this phone. Save a backup to Drive, email or anywhere else to keep
          it safe.
        </Text>
        <Pressable onPress={() => shareBackupFile(exportBackup(), today)} style={styles.button}>
          <Text style={styles.buttonLabel}>Export backup</Text>
        </Pressable>
        <Pressable onPress={confirmRestore} style={[styles.button, styles.secondaryButton]}>
          <Text style={[styles.buttonLabel, styles.secondaryLabel]}>Restore from backup</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

interface ReminderRowProps {
  title: string;
  description: string;
  enabled: boolean;
  minutes: number;
  onToggle: (enabled: boolean) => void;
  onChangeTime: (minutes: number) => void;
}

function ReminderRow({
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
    <View style={styles.reminder}>
      <View style={styles.reminderText}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        <Pressable onPress={pickTime} disabled={!enabled} hitSlop={spacing.sm}>
          <Text style={[styles.time, !enabled && styles.timeDisabled]}>
            {format(time, 'h:mm a')}
          </Text>
        </Pressable>
      </View>
      <Switch value={enabled} onValueChange={onToggle} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.muted,
    textTransform: 'uppercase',
    marginTop: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.md,
  },
  chips: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  reminder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  reminderText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 16,
    color: colors.text,
  },
  description: {
    fontSize: 13,
    color: colors.muted,
  },
  time: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
    marginTop: spacing.xs,
  },
  timeDisabled: {
    color: colors.muted,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: spacing.md,
    alignItems: 'center',
  },
  buttonLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: colors.background,
  },
  secondaryLabel: {
    color: colors.danger,
  },
});
