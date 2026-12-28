import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import Animated, { FadeIn, FadeInDown, LinearTransition } from 'react-native-reanimated';

import { EFFORT_POINTS } from '@/config/balance';

import type { Category, NewTask, Task } from '@/db/schema';
import { parseDayKey, toDayKey, weekdayOf } from '@/domain/day';
import { firstDueDay } from '@/domain/recurrence';
import type { DayKey, Effort, IntervalUnit, Recurrence, Weekday } from '@/domain/types';

import { Button } from './button';
import { Card } from './card';
import { Chip } from './chip';
import { PressableScale } from './pressable-scale';
import { categoryColor, colors, effortColors, fonts, radius, spacing, type } from './theme';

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
      <Animated.View entering={FadeInDown}>
        <Card>
          <Field label="What needs doing?">
            <FormInput value={title} onChangeText={setTitle} placeholder="Change water filter" />
          </Field>

          <Field label="Category">
            <View style={styles.chips}>
              {categories.map((category) => (
                <ColorChip
                  key={category.id}
                  label={category.name}
                  color={categoryColor(category.name)}
                  selected={category.id === categoryId}
                  onPress={() => setCategoryId(category.id)}
                />
              ))}
            </View>
          </Field>

          <Field label="Effort">
            <View style={styles.chips}>
              {EFFORTS.map((option) => (
                <ColorChip
                  key={option}
                  label={`${option[0].toUpperCase()}${option.slice(1)} +${EFFORT_POINTS[option]}`}
                  color={effortColors[option]}
                  selected={option === effort}
                  onPress={() => setEffort(option)}
                />
              ))}
            </View>
          </Field>
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(60)} layout={LinearTransition}>
        <Card>
          <Field label="Repeats">
            <View style={styles.chips}>
              {RECURRENCE_TYPES.map((option) => (
                <Chip
                  key={option.type}
                  label={option.label}
                  selected={option.type === recurrenceType}
                  onPress={() => {
                    setRecurrenceType(option.type);
                    if (option.type !== 'once' && dueDay === null) setDueDay(today);
                  }}
                />
              ))}
            </View>
          </Field>

          {needsInterval && (
            <Animated.View entering={FadeIn}>
              <Field label="Every">
                <View style={styles.chips}>
                  <FormInput
                    value={every}
                    onChangeText={setEvery}
                    keyboardType="number-pad"
                    style={styles.numberInput}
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
            </Animated.View>
          )}

          {recurrenceType === 'timesPerWeek' && (
            <Animated.View entering={FadeIn}>
              <Field label="Times per week">
                <View style={styles.chips}>
                  <FormInput
                    value={times}
                    onChangeText={setTimes}
                    keyboardType="number-pad"
                    style={styles.numberInput}
                  />
                  <Text style={styles.hint}>
                    Shows up daily until done this many times (Mon–Sun).
                  </Text>
                </View>
              </Field>
            </Animated.View>
          )}

          {recurrenceType === 'weekdays' && (
            <Animated.View entering={FadeIn}>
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
            </Animated.View>
          )}

          <Field label={task ? 'Next due' : 'Starts'}>
            <View style={styles.chips}>
              <Chip
                label={
                  dueDay ? `📅 ${format(parseDayKey(dueDay), 'EEE, MMM d')}` : '📅 Pick a date'
                }
                selected={dueDay !== null}
                onPress={pickDueDay}
              />
              {recurrenceType === 'once' && (
                <Chip label="Anytime" selected={dueDay === null} onPress={() => setDueDay(null)} />
              )}
            </View>
          </Field>
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(120)} layout={LinearTransition}>
        <Card>
          <Field label="Notes">
            <FormInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Anything to remember?"
              multiline
              style={styles.notes}
            />
          </Field>
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(180)} layout={LinearTransition}>
        <Button label={task ? 'Save changes' : 'Add task'} onPress={submit} disabled={!isValid} />
      </Animated.View>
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

/** A TextInput with a soft fill that lights up with a primary ring while focused. */
function FormInput({ style, ...props }: TextInputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <TextInput
      {...props}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      placeholderTextColor={colors.muted}
      style={[styles.input, focused && styles.inputFocused, style]}
    />
  );
}

interface ColorChipProps {
  label: string;
  color: string;
  selected: boolean;
  onPress: () => void;
}

function ColorChip({ label, color, selected, onPress }: ColorChipProps) {
  return (
    <PressableScale
      onPress={onPress}
      style={[
        styles.colorChip,
        selected
          ? { backgroundColor: color, borderColor: color, boxShadow: `0 3px 0 ${color}99` }
          : { borderColor: `${color}55` },
      ]}
    >
      <View style={[styles.colorDot, { backgroundColor: selected ? colors.onColor : color }]} />
      <Text style={[styles.colorChipLabel, selected && styles.colorChipLabelSelected]}>
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  field: {
    gap: spacing.sm,
  },
  label: {
    ...type.label,
    color: colors.muted,
  },
  hint: {
    ...type.caption,
    flex: 1,
    color: colors.muted,
  },
  input: {
    ...type.body,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    color: colors.text,
  },
  inputFocused: {
    backgroundColor: colors.surface,
    borderColor: colors.primary,
    boxShadow: `0 0 0 4px ${colors.primarySoft}`,
  },
  numberInput: {
    width: 64,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    textAlign: 'center',
  },
  notes: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  colorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md + 2,
    borderRadius: radius.pill,
    borderWidth: 2,
    backgroundColor: colors.surface,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
  },
  colorChipLabel: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.text,
  },
  colorChipLabelSelected: {
    color: colors.onColor,
  },
});
