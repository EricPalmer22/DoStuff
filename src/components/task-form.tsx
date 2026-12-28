import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import type { Category, NewTask, Task } from '@/db/schema';
import { parseDayKey, toDayKey, weekdayOf } from '@/domain/day';
import { firstDueDay } from '@/domain/recurrence';
import type { DayKey, Effort, IntervalUnit, Recurrence, Weekday } from '@/domain/types';

import { Chip } from './chip';
import { colors, spacing } from './theme';

export type TaskFormValues = Omit<NewTask, 'id' | 'active' | 'createdAt'>;

interface TaskFormProps {
  task?: Task;
  categories: Category[];
  today: DayKey;
  onSubmit: (values: TaskFormValues) => void;
}

const EFFORTS: Effort[] = ['trivial', 'small', 'medium', 'large', 'epic'];
const UNITS: IntervalUnit[] = ['day', 'week', 'month'];
const RECURRENCE_TYPES: { type: Recurrence['type']; label: string }[] = [
  { type: 'once', label: 'Once' },
  { type: 'fixedSchedule', label: 'On a schedule' },
  { type: 'weekdays', label: 'Weekdays' },
  { type: 'afterCompletion', label: 'After done' },
  { type: 'timesPerWeek', label: 'Times a week' },
];
const WEEKDAYS: { day: Weekday; label: string }[] = [
  { day: 1, label: 'Mon' },
  { day: 2, label: 'Tue' },
  { day: 3, label: 'Wed' },
  { day: 4, label: 'Thu' },
  { day: 5, label: 'Fri' },
  { day: 6, label: 'Sat' },
  { day: 0, label: 'Sun' },
];

export function TaskForm({ task, categories, today, onSubmit }: TaskFormProps) {
  const initial = task?.recurrence;
  const [title, setTitle] = useState(task?.title ?? '');
  const [notes, setNotes] = useState(task?.notes ?? '');
  const [categoryId, setCategoryId] = useState(task?.categoryId ?? categories[0]?.id);
  const [effort, setEffort] = useState<Effort>(task?.effort ?? 'small');
  const [recurrenceType, setRecurrenceType] = useState(initial?.type ?? 'once');
  const [every, setEvery] = useState(initial && 'every' in initial ? String(initial.every) : '1');
  const [unit, setUnit] = useState<IntervalUnit>(
    initial && 'unit' in initial ? initial.unit : 'week',
  );
  const [times, setTimes] = useState(
    initial?.type === 'timesPerWeek' ? String(initial.times) : '3',
  );
  const [weekdays, setWeekdays] = useState<Weekday[]>(
    initial?.type === 'weekdays' ? initial.days : [weekdayOf(today)],
  );
  const [dueDay, setDueDay] = useState<DayKey | null>(task ? task.nextDueDay : today);

  const everyCount = Number(every);
  const timesCount = Number(times);
  const needsInterval = recurrenceType === 'fixedSchedule' || recurrenceType === 'afterCompletion';
  const isValid =
    title.trim() !== '' &&
    categoryId !== undefined &&
    (!needsInterval || (Number.isInteger(everyCount) && everyCount >= 1)) &&
    (recurrenceType !== 'weekdays' || weekdays.length > 0) &&
    (recurrenceType !== 'timesPerWeek' ||
      (Number.isInteger(timesCount) && timesCount >= 1 && timesCount <= 7)) &&
    (recurrenceType === 'once' || dueDay !== null);

  function toggleWeekday(day: Weekday) {
    setWeekdays(weekdays.includes(day) ? weekdays.filter((d) => d !== day) : [...weekdays, day]);
  }

  function pickDueDay() {
    DateTimePickerAndroid.open({
      value: parseDayKey(dueDay ?? today),
      mode: 'date',
      onChange: (event, date) => {
        if (event.type === 'set' && date) setDueDay(toDayKey(date, 0));
      },
    });
  }

  function submit() {
    if (!isValid || categoryId === undefined) return;

    const recurrence = buildRecurrence();
    onSubmit({
      title: title.trim(),
      notes: notes.trim(),
      categoryId,
      effort,
      recurrence,
      nextDueDay: dueDay && firstDueDay(recurrence, dueDay),
    });
  }

  function buildRecurrence(): Recurrence {
    switch (recurrenceType) {
      case 'once':
        return { type: 'once' };
      case 'weekdays':
        return { type: 'weekdays', days: weekdays };
      case 'afterCompletion':
        return { type: 'afterCompletion', every: everyCount, unit };
      case 'fixedSchedule':
        return { type: 'fixedSchedule', every: everyCount, unit, anchorDay: scheduleAnchor() };
      case 'timesPerWeek':
        return { type: 'timesPerWeek', times: timesCount };
    }
  }

  // Keep the original anchor when the schedule is untouched, so month-end dates don't drift.
  function scheduleAnchor(): DayKey {
    const unchanged =
      initial?.type === 'fixedSchedule' &&
      initial.every === everyCount &&
      initial.unit === unit &&
      task?.nextDueDay === dueDay;
    return unchanged ? initial.anchorDay : (dueDay ?? today);
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Field label="Title">
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Change water filter"
          style={styles.input}
        />
      </Field>

      <Field label="Category">
        <View style={styles.chips}>
          {categories.map((category) => (
            <Chip
              key={category.id}
              label={category.name}
              selected={category.id === categoryId}
              onPress={() => setCategoryId(category.id)}
            />
          ))}
        </View>
      </Field>

      <Field label="Effort">
        <View style={styles.chips}>
          {EFFORTS.map((option) => (
            <Chip
              key={option}
              label={option}
              selected={option === effort}
              onPress={() => setEffort(option)}
            />
          ))}
        </View>
      </Field>

      <Field label="Repeats">
        <View style={styles.chips}>
          {RECURRENCE_TYPES.map(({ type, label }) => (
            <Chip
              key={type}
              label={label}
              selected={type === recurrenceType}
              onPress={() => {
                setRecurrenceType(type);
                if (type !== 'once' && dueDay === null) setDueDay(today);
              }}
            />
          ))}
        </View>
      </Field>

      {needsInterval && (
        <Field label="Every">
          <View style={styles.chips}>
            <TextInput
              value={every}
              onChangeText={setEvery}
              keyboardType="number-pad"
              style={[styles.input, styles.everyInput]}
            />
            {UNITS.map((option) => (
              <Chip
                key={option}
                label={everyCount === 1 ? option : `${option}s`}
                selected={option === unit}
                onPress={() => setUnit(option)}
              />
            ))}
          </View>
        </Field>
      )}

      {recurrenceType === 'timesPerWeek' && (
        <Field label="Times per week">
          <View style={styles.chips}>
            <TextInput
              value={times}
              onChangeText={setTimes}
              keyboardType="number-pad"
              style={[styles.input, styles.everyInput]}
            />
            <Text style={styles.label}>Shows up daily until done this many times (Mon–Sun).</Text>
          </View>
        </Field>
      )}

      {recurrenceType === 'weekdays' && (
        <Field label="On">
          <View style={styles.chips}>
            {WEEKDAYS.map(({ day, label }) => (
              <Chip
                key={day}
                label={label}
                selected={weekdays.includes(day)}
                onPress={() => toggleWeekday(day)}
              />
            ))}
          </View>
        </Field>
      )}

      <Field label={task ? 'Next due' : 'Starts'}>
        <View style={styles.chips}>
          <Chip
            label={dueDay ? format(parseDayKey(dueDay), 'EEE, MMM d') : 'Pick a date'}
            selected={dueDay !== null}
            onPress={pickDueDay}
          />
          {recurrenceType === 'once' && (
            <Chip label="Anytime" selected={dueDay === null} onPress={() => setDueDay(null)} />
          )}
        </View>
      </Field>

      <Field label="Notes">
        <TextInput
          value={notes}
          onChangeText={setNotes}
          multiline
          style={[styles.input, styles.notes]}
        />
      </Field>

      <Pressable
        onPress={submit}
        disabled={!isValid}
        style={[styles.save, !isValid && styles.saveDisabled]}
      >
        <Text style={styles.saveLabel}>Save</Text>
      </Pressable>
    </ScrollView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  field: {
    gap: spacing.sm,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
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
  everyInput: {
    width: 56,
    paddingVertical: 6,
    textAlign: 'center',
  },
  notes: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  save: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: spacing.md,
    alignItems: 'center',
  },
  saveDisabled: {
    opacity: 0.4,
  },
  saveLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
