/** A calendar day as 'yyyy-MM-dd'. Sorts and compares correctly as a string. */
export type DayKey = string;

export type Effort = 'trivial' | 'small' | 'medium' | 'large' | 'epic';

export type CategoryKind = 'required' | 'optional';

export type IntervalUnit = 'day' | 'week' | 'month';

/** 0 = Sunday ... 6 = Saturday, matching Date.getDay(). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type Recurrence =
  | { type: 'once' }
  | { type: 'fixedSchedule'; every: number; unit: IntervalUnit; anchorDay: DayKey }
  | { type: 'weekdays'; days: Weekday[] }
  | { type: 'afterCompletion'; every: number; unit: IntervalUnit }
  | { type: 'timesPerWeek'; times: number };

export type TaskEventType = 'complete' | 'skip';
