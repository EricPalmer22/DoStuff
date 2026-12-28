/**
 * DoStuff's voice: every line with personality lives in this file. Edit away.
 *
 * - A list means "pick one at random". The pick holds for the day (or for that one event), so
 *   text doesn't flicker every time the screen redraws. Add or remove lines freely.
 * - {braces} get filled in by the app. Keep the ones a line uses, or that bit goes missing.
 * - Item names live in src/game/catalog.ts, room styles in src/game/room-styles.ts.
 */

// The companion

/** The short mood tag on the home screen. {name} is the companion. */
export const moodTags = {
  thriving: [
    '🤩 Feral with joy',
    '🔥 Absolutely popping off',
    '💅 Living their best life',
    '🚀 Unstoppable, frankly',
    '🍾 Popping bottles',
    '😈 Drunk on power',
  ],
  happy: [
    '😊 Vibing',
    '🙂 Cautiously optimistic',
    '🎶 Humming something stupid',
    '😌 Pleasantly surprised',
    '🫶 Proud of you, weirdly',
    '🍵 Sipping tea about it',
  ],
  waiting: [
    '🙂 Staring at the wall',
    '👀 Watching you',
    '🕰️ Waiting, judgmentally',
    '🪑 Sitting very still',
    '🥱 Bored out of their skull',
    '📺 Doomscrolling',
  ],
  mopey: [
    '😔 Lying on the floor in protest',
    '🌧️ Writing sad poetry',
    '🫠 Melting',
    '🥀 Wilting dramatically',
    '😤 Passive-aggressive',
    '🍷 Day drinking',
  ],
};

/**
 * What the companion says on the Today screen. {name} is the companion. In mopey lines,
 * {count} is the number of overdue chores and {chores} is "chore" or "chores".
 */
export const companionSays = {
  thriving: [
    '{name} is screaming. Good screaming. Daily goal crushed.',
    '{name} has never been more attracted to your productivity.',
    "{name} is telling everyone at the bar about you. It's embarrassing.",
    '{name} thinks you might actually have your shit together.',
    "{name} wants it on record that they always believed in you. (They didn't.)",
    '{name} is doing a little dance. Do not make eye contact.',
  ],
  happy: [
    "{name} is impressed you're doing things. Keep going, you beautiful disaster.",
    "{name} noticed you did a task. They're not crying, you're crying.",
    '{name} says that was a good start. Emphasis on start.',
    "{name} is cautiously proud. Don't ruin it.",
    '{name} approves. Mostly.',
    '{name} is rooting for you. Loudly. In public.',
  ],
  waiting: [
    '{name} is waiting to see what you do today. No pressure. (Pressure.)',
    "{name} hasn't blinked since you opened the app.",
    '{name} has been staring at your to-do list for an hour. It has not done itself.',
    '{name} is pretending not to watch you. They are watching you.',
    '{name} wonders if today is the day you become a functional adult.',
    'Rise and grind, says {name}, who has never ground anything in their life.',
  ],
  mopey: [
    '{name} is lying face down because of {count} overdue {chores}.',
    '{name} can smell the {count} overdue {chores} from here.',
    '{name} has started a support group for your {count} overdue {chores}.',
    "{name} isn't mad. Just disappointed. About {count} overdue {chores}.",
    '{name} wrote a strongly worded letter about {count} overdue {chores}.',
    '{name} is sulking. {count} overdue {chores}. You know what you did.',
  ],
};

/** The emoji badge on the companion. Not random, one per mood. */
export const moodEmoji = {
  thriving: '💖',
  happy: '😊',
  waiting: '💤',
  mopey: '😢',
};

/** Growth stage names, from just hatched to fully grown. Exactly four. */
export const stageNames = ['Gremlin', 'Little Freak', 'Teen Menace', 'Absolute Unit'];

/** Level titles: each one applies from that level up, until the next. Keep them in order. */
export const levelTitles: [level: number, title: string][] = [
  [1, 'Barely Upright'],
  [3, 'Technically Trying'],
  [5, 'Mildly Competent'],
  [7, 'Suspiciously Productive'],
  [10, 'Moderately Functional Adult'],
  [15, 'Has Their Shit Together'],
  [20, 'Certified Haver of It Together'],
  [25, 'Chore Goblin Supreme'],
  [30, 'Terrifyingly Organized'],
  [40, 'Problematically Productive'],
  [50, 'Ascended Beyond Laundry'],
];

/** Effort names in the task form and task list. */
export const effortNames = {
  trivial: 'Barely a thing',
  small: 'Small',
  medium: 'Medium',
  large: 'Big',
  epic: 'Absolute unit',
};

// Celebrations: the pop-up toasts

/** {days} is the streak length. */
export const streakToasts = [
  '🔥 {days}-day streak!',
  '🔥 {days} days in a row. Who even are you?',
  '🔥 {days}-day streak. Unsettlingly consistent.',
  '🔥 {days} days. The streak lives. For now.',
];

export const weeklyTargetToasts = [
  '🎯 Weekly target hit! Bonus points',
  '🎯 Weekly target smashed. Bonus points, you freak',
  "🎯 Weekly target done. Bonus points. Don't let it go to your head",
];

export const dailyGoalToasts = [
  '🎁 Daily goal hit! Your gift is ready',
  '🎁 Daily goal destroyed. Go open your present',
  "🎁 Daily goal done. There's a gift. Don't get excited, it might be a rock",
];

/** {level} is the new level, {title} its title from levelTitles. */
export const levelUpToasts = [
  '⭐ Level {level}: {title}',
  '⭐ Level {level}! You are now {title}',
  '⭐ Level {level} unlocked. New title: {title}',
];

/** {name} is the companion, {stage} the new stage name. */
export const grewToasts = [
  '{name} grew into a {stage}! God help us all',
  '{name} is now a {stage}. They grow up so fast. Too fast. Worryingly fast',
  "{name} evolved into a {stage}. There's no going back",
];

/** {emoji} and {trophy} are the trophy's emoji and name. */
export const trophyToasts = [
  '{emoji} Trophy earned: {trophy}!',
  '{emoji} {trophy}. Put it on your résumé',
  '{emoji} You earned {trophy}. Mount it on the wall',
];

// Notifications

/** Morning plan. {count} tasks due, {tasks} is "task" or "tasks". The body lists them. */
export const morningTitles = [
  "{count} {tasks} on today's plan",
  'Get up. {count} {tasks} today',
  'Rise and suffer: {count} {tasks}',
  'Good morning, gremlin. {count} {tasks} await',
  'The laundry knows what you did. {count} {tasks} today',
];

/** Long-interval chore alert. {task} is the chore's title, {schedule} how often it repeats. */
export const choreTitles = [
  '🧰 {task} is due today',
  "🧰 {task} is due. It's been a while. It's getting weird",
  '🧰 {task} today. It may have become sentient',
];
export const choreBodies = [
  "{schedule}, so it's easy to forget. Knock it out today.",
  '{schedule}. You will forget otherwise. We both know it.',
  '{schedule}. Do it now and forget about it for ages.',
];

/** Evening nudge while the streak is alive. {days} is the streak. */
export const streakAtRiskTitles = [
  'Your {days}-day streak is at risk 🔥',
  'Your {days}-day streak is in danger and honestly so are you 🔥',
  '{days} days of effort, about to die. Your call 🔥',
];
/** Evening nudge with no streak going. */
export const nothingDoneTitles = [
  'Nothing done yet today',
  'Zero tasks today. Bold strategy',
  "You've done nothing today. Iconic, but no",
];
/** {name} is the companion (or "Your egg"). */
export const eveningBodies = [
  '{name} is waiting. One task keeps the streak alive.',
  '{name} is pacing. Do one thing. Literally anything.',
  "{name} says one task and you're off the hook. Liar, but still.",
];

/** Under the item in the purchase celebration. */
export const purchaseLines = [
  'Yours now. No refunds.',
  'Treat yourself, you menace.',
  'Money well spent. Probably.',
  'Capitalism wins again.',
  'Your companion is losing their mind.',
  'Into the room it goes.',
  'Impulse control: zero. Vibes: immaculate.',
  'You deserve this. Nobody asked, but you do.',
];

// The friends feed

/** {title} is the task title, when the friend shares titles. */
export const feedTaskTitled = [
  'finished “{title}”',
  'finished “{title}” and is being smug about it',
  'actually did “{title}”. Witnesses confirm',
];
/** {category} is the task's category, when titles are private. */
export const feedTask = [
  'finished a {category} task',
  'did a {category} thing. Suspicious',
  'finished a {category} task and is now insufferable',
  'quietly handled some {category} business',
];
export const feedGoal = [
  'hit their daily goal 🎯',
  'crushed their daily goal 🎯 Show-off',
  'hit their daily goal 🎯 and wants you to know',
];
/** {level} is the new level, {title} its title. */
export const feedLevel = ['reached level {level} ⭐', 'is now level {level}: {title} ⭐'];
/** {trophy} and {emoji} are the trophy's name and emoji. */
export const feedTrophy = ['earned {trophy} {emoji}', 'earned {trophy} {emoji}. Bow down'];

/** The cheer button in the feed. */
export const cheerEmoji = '🤘';

// Screens

export const screens = {
  todayAllClearTitle: [
    'All clear for today!',
    'Nothing due. Suspicious.',
    'Clear schedule. Unheard of.',
  ],
  todayAllClearMessage: [
    'Nothing is due. Enjoy the breather, or get ahead on something below.',
    'Nothing is due. Rot in peace, or get ahead on something below.',
    'Your list is empty. Treat yourself, or flex on future you with something below.',
  ],
  noTasksTitle: 'No tasks yet',
  noTasksMessage: 'Add a task or pick one from the templates. Your companion is bored.',
  streakHint: [
    'Finish any task today to keep it going.',
    'Do one thing today or the streak dies. No pressure.',
    'One task. Any task. Keep the flame alive.',
  ],
  giftButton: 'Open your daily gift',
  giftTitle: ['A gift for you!', 'You earned a thing!', 'Present time, baby'],
  giftHint: [
    'You hit your daily goal. Something special is inside.',
    'You hit your daily goal. It could be anything. It could be a rat.',
  ],
  giftLockedTitle: 'Still wrapped',
  giftLockedHint: "Hit your daily goal to earn today's gift. No peeking.",
  giftDone: ['Nice!', 'Hell yeah', 'Into the pile it goes'],
  eggHint: 'Finish your first task to hatch this egg. It can hear you.',
  eggHatching: 'Your egg is hatching! 🐣',
  hatchTitle: 'Who is inside?',
  hatchSubtitle: 'Pick a gremlin to raise. No returns.',
  hatchButton: 'Hatch! ✨',
  welcomeTitle: 'Welcome to DoStuff',
  welcomeSubtitle: 'Do your chores, raise a little freak, get weird about it.',
  homeEmptyStorage: 'Nothing in storage. Go buy some crap at the shop.',
  homeEmptyTitle: 'No one home yet',
  homeEmptyMessage: 'Hatch your companion first.',
  overdueChoreTitle: 'Overdue chore',
  overdueChorePrompt: 'Did you finish "{task}"? Be honest.',
  overdueChoreNo: 'Not yet',
  overdueChoreYes: 'Done!',
  skipButton: 'Not today',
  statsEmpty: 'Nothing done yet. Your first task will show up here!',
  shopTitle: 'Decor shop',
  shopSubtitle: 'Seasonal sets, weekly finds and questionable objects.',
  feedEmpty: 'Nothing yet. Finished tasks will show up here.',
  friendMood: '{name} right now: {mood}',
};
