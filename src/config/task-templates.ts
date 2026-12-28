import type { Effort, IntervalUnit, Recurrence } from '@/domain/types';

export interface TaskTemplate {
  title: string;
  category: string;
  effort: Effort;
  recurrence: Recurrence;
  /** Offered during onboarding. */
  starter?: true;
}

function after(every: number, unit: IntervalUnit): Recurrence {
  return { type: 'afterCompletion', every, unit };
}

function perWeek(times: number): Recurrence {
  return { type: 'timesPerWeek', times };
}

export const TEMPLATE_CATEGORIES = ['Household', 'Self care', 'Hobby'];

export const TASK_TEMPLATES: TaskTemplate[] = [
  // Household
  { title: 'Do the dishes', category: 'Household', effort: 'small', recurrence: after(1, 'day') },
  {
    title: 'Take out the trash',
    category: 'Household',
    effort: 'small',
    recurrence: after(1, 'week'),
    starter: true,
  },
  {
    title: 'Take out recycling',
    category: 'Household',
    effort: 'small',
    recurrence: after(2, 'week'),
  },
  {
    title: 'Do laundry',
    category: 'Household',
    effort: 'medium',
    recurrence: after(1, 'week'),
    starter: true,
  },
  {
    title: 'Wash bedding',
    category: 'Household',
    effort: 'medium',
    recurrence: after(2, 'week'),
    starter: true,
  },
  {
    title: 'Vacuum',
    category: 'Household',
    effort: 'medium',
    recurrence: after(1, 'week'),
    starter: true,
  },
  {
    title: 'Mop the floors',
    category: 'Household',
    effort: 'medium',
    recurrence: after(2, 'week'),
  },
  {
    title: 'Clean the kitchen',
    category: 'Household',
    effort: 'medium',
    recurrence: after(1, 'week'),
  },
  {
    title: 'Clean the bathroom',
    category: 'Household',
    effort: 'large',
    recurrence: after(2, 'week'),
    starter: true,
  },
  { title: 'Dust surfaces', category: 'Household', effort: 'small', recurrence: after(2, 'week') },
  {
    title: 'Water the plants',
    category: 'Household',
    effort: 'trivial',
    recurrence: after(3, 'day'),
  },
  { title: 'Cook a meal at home', category: 'Household', effort: 'medium', recurrence: perWeek(4) },
  {
    title: 'Grocery shopping',
    category: 'Household',
    effort: 'medium',
    recurrence: after(1, 'week'),
  },
  { title: 'Pay bills', category: 'Household', effort: 'small', recurrence: after(1, 'month') },
  {
    title: 'Clean out the fridge',
    category: 'Household',
    effort: 'medium',
    recurrence: after(1, 'month'),
  },
  {
    title: 'Clean the oven',
    category: 'Household',
    effort: 'large',
    recurrence: after(3, 'month'),
  },
  {
    title: 'Change water filter',
    category: 'Household',
    effort: 'small',
    recurrence: after(3, 'month'),
    starter: true,
  },
  {
    title: 'Replace HVAC filter',
    category: 'Household',
    effort: 'small',
    recurrence: after(3, 'month'),
  },
  {
    title: 'Test smoke detectors',
    category: 'Household',
    effort: 'trivial',
    recurrence: after(6, 'month'),
  },

  // Self care
  {
    title: 'Exercise',
    category: 'Self care',
    effort: 'medium',
    recurrence: perWeek(3),
    starter: true,
  },
  {
    title: 'Go for a walk',
    category: 'Self care',
    effort: 'small',
    recurrence: after(1, 'day'),
    starter: true,
  },
  { title: 'Stretch', category: 'Self care', effort: 'trivial', recurrence: after(1, 'day') },
  { title: 'Meditate', category: 'Self care', effort: 'small', recurrence: after(1, 'day') },
  { title: 'Journal', category: 'Self care', effort: 'small', recurrence: after(1, 'day') },
  {
    title: 'Drink enough water',
    category: 'Self care',
    effort: 'trivial',
    recurrence: after(1, 'day'),
  },
  { title: 'Take vitamins', category: 'Self care', effort: 'trivial', recurrence: after(1, 'day') },
  {
    title: 'Skincare routine',
    category: 'Self care',
    effort: 'trivial',
    recurrence: after(1, 'day'),
  },
  {
    title: 'Go to bed on time',
    category: 'Self care',
    effort: 'small',
    recurrence: after(1, 'day'),
  },
  { title: 'Meal prep', category: 'Self care', effort: 'large', recurrence: after(1, 'week') },
  {
    title: 'Call a friend or family',
    category: 'Self care',
    effort: 'small',
    recurrence: after(1, 'week'),
  },
  { title: 'Get a haircut', category: 'Self care', effort: 'small', recurrence: after(6, 'week') },
  {
    title: 'Dentist checkup',
    category: 'Self care',
    effort: 'medium',
    recurrence: after(6, 'month'),
  },

  // Hobby
  {
    title: 'Read for 20 minutes',
    category: 'Hobby',
    effort: 'small',
    recurrence: after(1, 'day'),
    starter: true,
  },
  { title: 'Practice an instrument', category: 'Hobby', effort: 'small', recurrence: perWeek(3) },
  {
    title: 'Learn something new',
    category: 'Hobby',
    effort: 'medium',
    recurrence: after(1, 'week'),
  },
  {
    title: 'Work on a hobby project',
    category: 'Hobby',
    effort: 'large',
    recurrence: after(1, 'week'),
    starter: true,
  },
];
