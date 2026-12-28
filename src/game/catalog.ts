import type { GIFT_RARITY_WEIGHTS } from '@/config/balance';
import { addDays } from '@/domain/day';
import type { DayKey } from '@/domain/types';

export type Rarity = keyof typeof GIFT_RARITY_WEIGHTS;

export interface CatalogItem {
  id: string;
  emoji: string;
  name: string;
  rarity: Rarity;
  /** Shop price. Gift-only collectibles have none. */
  price?: number;
  /** Completed tasks needed in a category before the item can be bought or gifted. */
  unlock?: { category: string; tasks: number };
  /** Temporary items leave the room this many days after they're bought. */
  lastsDays?: number;
  /** Seasonal items are only sold in this month, 1 to 12. */
  month?: number;
  /** Trophies are awarded, never bought, once the longest streak reaches this many days. */
  trophyStreak?: number;
}

export const CATALOG: CatalogItem[] = [
  // Shop basics
  { id: 'plant', emoji: '🪴', name: "Plant I'll kill", rarity: 'common', price: 40 },
  { id: 'lamp', emoji: '💡', name: 'Moody lamp', rarity: 'common', price: 50 },
  { id: 'books', emoji: '📚', name: 'Unread books', rarity: 'common', price: 60 },
  { id: 'teddy', emoji: '🧸', name: 'Stress bear', rarity: 'common', price: 70 },
  { id: 'frame', emoji: '🖼️', name: 'Cursed painting', rarity: 'common', price: 80 },
  { id: 'clock', emoji: '🕰️', name: 'Mocking clock', rarity: 'common', price: 90 },
  { id: 'chair', emoji: '🪑', name: 'Clothes chair', rarity: 'common', price: 100 },
  { id: 'broom', emoji: '🧹', name: 'Decorative broom', rarity: 'common', price: 45 },
  { id: 'drawer', emoji: '🗄️', name: 'Junk drawer', rarity: 'common', price: 55 },
  { id: 'bucket', emoji: '🪣', name: 'Leak bucket', rarity: 'common', price: 35 },
  { id: 'extinguisher', emoji: '🧯', name: 'Fire extinguisher', rarity: 'common', price: 65 },
  { id: 'suitcase', emoji: '🧳', name: 'Unpacked suitcase', rarity: 'common', price: 75 },
  { id: 'plunger', emoji: '🪠', name: 'Plunger of power', rarity: 'common', price: 40 },
  { id: 'window', emoji: '🪟', name: 'Window to nowhere', rarity: 'rare', price: 120 },
  { id: 'couch', emoji: '🛋️', name: 'Doom couch', rarity: 'rare', price: 200 },
  { id: 'bed', emoji: '🛏️', name: 'Rot bed', rarity: 'rare', price: 250 },
  { id: 'tv', emoji: '📺', name: 'Brain melt TV', rarity: 'rare', price: 300 },
  { id: 'discoball', emoji: '🪩', name: 'Disco ball', rarity: 'rare', price: 180 },
  { id: 'console', emoji: '🎮', name: 'Avoidance console', rarity: 'rare', price: 220 },
  { id: 'battlestation', emoji: '🖥️', name: 'Battlestation', rarity: 'rare', price: 260 },
  { id: 'cart', emoji: '🛒', name: 'Stolen cart', rarity: 'rare', price: 130 },
  { id: 'throne', emoji: '🚽', name: 'Porcelain throne', rarity: 'rare', price: 160 },
  { id: 'radio', emoji: '📻', name: 'Haunted radio', rarity: 'rare', price: 130 },
  { id: 'aquarium', emoji: '🐠', name: 'Fish (sentient)', rarity: 'epic', price: 350 },
  { id: 'trex', emoji: '🦖', name: 'Emotional T. rex', rarity: 'epic', price: 340 },
  { id: 'ufo', emoji: '🛸', name: 'UFO (borrowed)', rarity: 'epic', price: 380 },

  // Questionable objects
  { id: 'femur', emoji: '🦴', name: 'A single femur', rarity: 'common', price: 60 },
  { id: 'beans', emoji: '🥫', name: 'Unlabeled can', rarity: 'common', price: 40 },
  { id: 'jar', emoji: '🫙', name: 'Jar of something', rarity: 'common', price: 50 },
  { id: 'eightball', emoji: '🎱', name: 'Bad advice ball', rarity: 'common', price: 70 },
  { id: 'mousetrap', emoji: '🪤', name: 'Armed mousetrap', rarity: 'common', price: 45 },
  { id: 'spider', emoji: '🕷️', name: 'Roommate spider', rarity: 'common', price: 55 },
  { id: 'snail', emoji: '🐌', name: 'Racing snail', rarity: 'common', price: 60 },
  { id: 'knife', emoji: '🔪', name: 'Suspicious knife', rarity: 'common', price: 65 },
  { id: 'vitamins', emoji: '💊', name: 'Expired vitamins', rarity: 'common', price: 50 },
  { id: 'roach', emoji: '🪳', name: 'Support roach', rarity: 'rare', price: 120 },
  { id: 'rat', emoji: '🐀', name: 'Rat bastard', rarity: 'rare', price: 140 },
  { id: 'rock', emoji: '🗿', name: 'Staring rock', rarity: 'rare', price: 150 },
  { id: 'snake', emoji: '🐍', name: 'Danger noodle', rarity: 'rare', price: 170 },
  { id: 'goo', emoji: '🧪', name: 'Glowing goo', rarity: 'rare', price: 140 },
  { id: 'axe', emoji: '🪓', name: 'Axe, just in case', rarity: 'rare', price: 150 },
  { id: 'heart', emoji: '🫀', name: 'Spare heart', rarity: 'epic', price: 300 },
  { id: 'raccoon', emoji: '🦝', name: 'Trash panda', rarity: 'epic', price: 320 },
  { id: 'coffin', emoji: '⚰️', name: 'Nap coffin', rarity: 'epic', price: 330 },

  // Category unlocks
  unlockable('mirror', '🪞', 'Judgy mirror', 'rare', 150, 'Household', 10),
  unlockable('sponge', '🧽', 'Sponge of honor', 'rare', 200, 'Household', 20),
  unlockable('bathtub', '🛁', 'Crying tub', 'epic', 400, 'Household', 30),
  unlockable('soapshrine', '🧼', 'Soap shrine', 'epic', 500, 'Household', 50),
  unlockable('easel', '🎨', 'Abandoned easel', 'rare', 150, 'Hobby', 10),
  unlockable('keyboard', '🎹', 'Keyboard (3 songs)', 'rare', 220, 'Hobby', 20),
  unlockable('guitar', '🎸', 'Wonderwall guitar', 'epic', 300, 'Hobby', 30),
  unlockable('theatermask', '🎭', 'Theater kid mask', 'epic', 480, 'Hobby', 50),
  unlockable('ball', '⚽', 'Rage ball', 'rare', 100, 'Self care', 10),
  unlockable('zen', '🧘', 'Zen goblin', 'rare', 200, 'Self care', 20),
  unlockable('skateboard', '🛹', 'Midlife skateboard', 'epic', 250, 'Self care', 30),
  unlockable('homegym', '🏋️', 'Home gym (unused)', 'epic', 450, 'Self care', 50),

  // Temporary treats, a few of which are in the shop each week
  treat('bouquet', '💐', 'Apology bouquet', 30, 4),
  treat('balloons', '🎈', 'Sad balloons', 15, 2),
  treat('candle', '🕯️', 'Ritual candle', 15, 3),
  treat('cake', '🎂', 'Cake for no reason', 25, 2),
  treat('pizza', '🍕', 'Cold pizza', 10, 1),
  treat('cupcake', '🧁', 'Emotional cupcake', 15, 2),
  treat('confetti', '🎊', 'Pity confetti', 10, 1),
  treat('bubbles', '🫧', 'Anxiety bubbles', 10, 1),
  treat('meat', '🍖', 'Gas station meat', 10, 1),
  treat('boxwine', '🍷', 'Boxed wine', 20, 2),
  treat('slushie', '🥤', 'Mystery slushie', 10, 1),
  treat('taco', '🌮', 'Midnight taco', 10, 1),
  treat('donut', '🍩', 'Breakroom donut', 10, 1),
  treat('beer', '🍺', 'Warm beer', 15, 1),
  treat('coffee', '☕', 'Fifth coffee', 10, 1),
  treat('fries', '🍟', 'Car fries', 10, 1),
  treat('boba', '🧋', 'Bribe boba', 15, 2),
  treat('icecream', '🍦', 'Melting cone', 10, 1),
  treat('ramen', '🍜', 'Sad ramen', 10, 1),
  treat('party', '🎉', 'Party for one', 15, 1),
  treat('popcorn', '🍿', 'Drama popcorn', 15, 2),
  treat('firecracker', '🧨', 'Sketchy firework', 20, 1),
  treat('martini', '🍸', 'Dirty martini', 20, 2),

  // Seasonal collections: sold only in their month
  ...season(1, [
    ['mittens', '🧤', 'One mitten', 'common', 80],
    ['scarf', '🧣', 'Itchy scarf', 'common', 70],
    ['hockeystick', '🏒', 'Beer league stick', 'common', 90],
    ['skis', '🎿', 'Skis (never used)', 'rare', 180],
    ['snowman', '⛄', 'Anxious snowman', 'rare', 160],
    ['icecube', '🧊', 'Decorative ice', 'rare', 150],
    ['snowcloud', '🌨️', 'Personal blizzard', 'epic', 380],
    ['polarbear', '🐻‍❄️', 'Hibernating bear', 'epic', 380],
    ['toast', '🥂', 'Resolution toast', 'common', 25, 2],
    ['soup', '🍲', 'Hangover soup', 'common', 15, 2],
  ]),
  ...season(2, [
    ['loveletter', '💌', 'Unsent love letter', 'common', 70],
    ['heartbox', '💝', 'Box of feelings', 'common', 90],
    ['exhoodie', '🧥', "Ex's hoodie", 'common', 80],
    ['kissmark', '💋', 'Mystery kiss mark', 'common', 60],
    ['rose', '🌹', 'Rose (wilting)', 'rare', 160],
    ['swan', '🦢', 'Aggressive swan', 'rare', 170],
    ['cupid', '💘', "Cupid's crossbow", 'epic', 360],
    ['ring', '💍', 'Gumball ring', 'epic', 360],
    ['chocolates', '🍫', 'Discount chocolate', 'common', 20, 3],
    ['cakeslice', '🍰', 'Lonely cake slice', 'common', 20, 2],
  ]),
  ...season(3, [
    ['umbrella', '☂️', 'Broken umbrella', 'common', 80],
    ['kite', '🪁', 'Kite in a tree', 'common', 100],
    ['raincloud', '🌧️', 'Pet rain cloud', 'common', 80],
    ['caterpillar', '🐛', 'Very hungry bug', 'common', 60],
    ['frog', '🐸', 'Possibly a prince', 'rare', 160],
    ['boots', '🥾', 'Muddy boots', 'rare', 140],
    ['clover', '🍀', 'Stolen luck', 'epic', 380],
    ['tornado', '🌪️', 'Spring tornado', 'epic', 380],
    ['tulips', '🌷', 'Grocery tulips', 'common', 20, 3],
    ['juice', '🧃', 'Juice cleanse', 'common', 15, 3],
  ]),
  ...season(4, [
    ['picnic', '🧺', 'Ant buffet', 'common', 90],
    ['spareumbrella', '🌂', 'Backup umbrella', 'common', 60],
    ['ladybug', '🐞', 'Ladybug mafia', 'common', 70],
    ['bunny', '🐇', 'Suspicious bunny', 'rare', 150],
    ['blossom', '🌸', 'Allergy blossom', 'rare', 180],
    ['sheep', '🐑', 'Naked sheep', 'rare', 160],
    ['butterfly', '🦋', 'Social butterfly', 'epic', 360],
    ['peacock', '🦚', 'Vain peacock', 'epic', 360],
    ['daisies', '🌼', 'Indecisive daisies', 'common', 20, 3],
    ['jellybeans', '🍬', 'Bad jelly beans', 'common', 15, 2],
  ]),
  ...season(5, [
    ['sunhat', '👒', 'Huge sun hat', 'common', 80],
    ['windchime', '🎐', 'Noisy wind chime', 'common', 100],
    ['cactus', '🌵', 'Unkillable cactus', 'common', 60],
    ['dadcap', '🧢', 'Dad cap', 'common', 50],
    ['sunflower', '🌻', 'Nosy sunflower', 'rare', 160],
    ['turtle', '🐢', 'Turbo turtle', 'rare', 150],
    ['bee', '🐝', 'Bee (unionized)', 'epic', 360],
    ['parrot', '🦜', 'Rude parrot', 'epic', 360],
    ['strawberries', '🍓', 'Bruised berries', 'common', 15, 2],
    ['burger', '🍔', 'Charred burger', 'common', 15, 1],
  ]),
  ...season(6, [
    ['flipflops', '🩴', 'One flip flop', 'common', 70],
    ['sunscreen', '🧴', 'SPF 1000', 'common', 50],
    ['swimsuit', '🩱', 'Ugly swimsuit', 'common', 70],
    ['coral', '🪸', 'Smug coral', 'rare', 160],
    ['parasol', '⛱️', 'Sunburn shield', 'rare', 180],
    ['volleyball', '🏐', 'Volleyball friend', 'rare', 150],
    ['dolphin', '🐬', 'Shady dolphin', 'epic', 380],
    ['shark', '🦈', 'Land shark', 'epic', 380],
    ['watermelon', '🍉', 'Warm watermelon', 'common', 15, 2],
    ['shaveice', '🍧', 'Brain freeze ice', 'common', 15, 1],
  ]),
  ...season(7, [
    ['compass', '🧭', 'Broken compass', 'common', 80],
    ['streamers', '🎏', 'Leftover streamers', 'common', 90],
    ['mosquitoes', '🦟', 'Mosquito swarm', 'common', 40],
    ['firewood', '🪵', 'Damp firewood', 'common', 60],
    ['tent', '🏕️', 'Leaky tent', 'rare', 200],
    ['canoe', '🛶', 'Tippy canoe', 'rare', 160],
    ['flamingo', '🦩', 'Lawn flamingo', 'epic', 360],
    ['ferriswheel', '🎡', 'Carnival wheel', 'epic', 380],
    ['fireworks', '🎆', 'Neighbor fireworks', 'common', 30, 2],
    ['hotdog', '🌭', 'Mystery hot dog', 'common', 10, 1],
  ]),
  ...season(8, [
    ['sunglasses', '🕶️', 'Gas station shades', 'common', 70],
    ['palm', '🌴', 'Inflatable palm', 'common', 70],
    ['lobster', '🦞', 'Sunburnt lobster', 'common', 90],
    ['crab', '🦀', 'Crab (crabby)', 'rare', 160],
    ['sailboat', '⛵', 'Sailboat (stolen)', 'rare', 200],
    ['pufferfish', '🐡', 'Puffed-up fish', 'rare', 160],
    ['octopus', '🐙', 'Octopus (8 hugs)', 'epic', 360],
    ['island', '🏝️', 'Private island', 'epic', 400],
    ['tropicaldrink', '🍹', 'Umbrella drink', 'common', 15, 2],
    ['lemonade', '🍋', 'Sour lemonade', 'common', 10, 2],
  ]),
  ...season(9, [
    ['notebook', '📓', 'Blank notebook', 'common', 70],
    ['backpack', '🎒', 'Nerd backpack', 'common', 100],
    ['pencil', '✏️', 'Chewed pencil', 'common', 40],
    ['protractor', '📐', 'Unused protractor', 'common', 50],
    ['owl', '🦉', 'Night owl', 'rare', 180],
    ['mapleleaf', '🍁', 'Overeager leaf', 'rare', 140],
    ['hedgehog', '🦔', 'Prickly roommate', 'epic', 360],
    ['beaver', '🦫', 'Busy beaver', 'epic', 360],
    ['apples', '🍎', 'Teacher bribe', 'common', 20, 3],
    ['croissant', '🥐', 'Basic croissant', 'common', 15, 2],
  ]),
  ...season(10, [
    ['cobwebs', '🕸️', 'Free cobwebs', 'common', 70],
    ['skull', '💀', 'Desk skull', 'common', 90],
    ['blackcat', '🐈‍⬛', 'Bad-luck cat', 'common', 90],
    ['wand', '🪄', 'Fake wand', 'common', 60],
    ['tombstone', '🪦', "Ex's tombstone", 'rare', 160],
    ['bat', '🦇', 'Bat (vampire?)', 'rare', 180],
    ['wizard', '🧙', 'Amateur wizard', 'rare', 170],
    ['ghost', '👻', 'Landlord ghost', 'epic', 380],
    ['vampire', '🧛', 'Vampire roommate', 'epic', 400],
    ['jackolantern', '🎃', 'Rotting pumpkin', 'common', 25, 4],
    ['candy', '🍭', 'Stale candy', 'common', 10, 2],
  ]),
  ...season(11, [
    ['leaves', '🍂', 'Unraked leaves', 'common', 80],
    ['yarn', '🧶', 'Abandoned knitting', 'common', 90],
    ['corn', '🌽', 'Cursed corn', 'common', 50],
    ['yam', '🍠', 'Lone yam', 'common', 40],
    ['turkey', '🦃', 'Turkey (alive)', 'rare', 160],
    ['football', '🏈', 'Feud football', 'rare', 150],
    ['fox', '🦊', 'Sly fox', 'epic', 360],
    ['bison', '🦬', 'Indoor bison', 'epic', 380],
    ['pie', '🥧', 'Store-bought pie', 'common', 20, 3],
    ['drumstick', '🍗', 'Leftover drumstick', 'common', 10, 2],
  ]),
  ...season(12, [
    ['bells', '🔔', 'Annoying bells', 'common', 70],
    ['skates', '⛸️', 'Ankle-breakers', 'common', 80],
    ['mallsanta', '🎅', 'Mall Santa', 'common', 90],
    ['bow', '🎀', 'Regifted bow', 'common', 60],
    ['menorah', '🕎', 'Menorah', 'rare', 160],
    ['reindeer', '🦌', 'Rude-olph', 'rare', 200],
    ['sled', '🛷', 'Sled of doom', 'rare', 170],
    ['tree', '🎄', 'Tree (fire hazard)', 'epic', 400],
    ['elf', '🧝', 'Workplace elf', 'epic', 380],
    ['cookies', '🍪', "Santa's cookies", 'common', 15, 2],
    ['eggnog', '🥛', 'Spiked eggnog', 'common', 20, 2],
  ]),

  // Streak trophies
  { id: 'medal7', emoji: '🏅', name: 'One Whole Week', rarity: 'rare', trophyStreak: 7 },
  { id: 'medal30', emoji: '🥉', name: 'Freakishly Consistent', rarity: 'rare', trophyStreak: 30 },
  { id: 'medal60', emoji: '🎖️', name: 'Habit Goblin', rarity: 'epic', trophyStreak: 60 },
  { id: 'medal100', emoji: '🥈', name: 'Clinically Reliable', rarity: 'epic', trophyStreak: 100 },
  { id: 'diamond200', emoji: '💎', name: 'Diamond Hands', rarity: 'epic', trophyStreak: 200 },
  {
    id: 'trophy365',
    emoji: '🏆',
    name: 'Seek Help (Affectionate)',
    rarity: 'epic',
    trophyStreak: 365,
  },

  // Gift-only collectibles
  { id: 'duck', emoji: '🦆', name: 'Debug duck', rarity: 'common' },
  { id: 'mushroom', emoji: '🍄', name: 'Suspicious shroom', rarity: 'common' },
  { id: 'shell', emoji: '🐚', name: 'Haunted seashell', rarity: 'common' },
  { id: 'worm', emoji: '🪱', name: 'Pet worm', rarity: 'common' },
  { id: 'tooth', emoji: '🦷', name: "Somebody's tooth", rarity: 'common' },
  { id: 'germ', emoji: '🦠', name: 'Pet germ', rarity: 'common' },
  { id: 'magnet', emoji: '🧲', name: 'Clingy magnet', rarity: 'common' },
  { id: 'yoyo', emoji: '🪀', name: 'Possessed yo-yo', rarity: 'common' },
  { id: 'dice', emoji: '🎲', name: 'Loaded dice', rarity: 'common' },
  { id: 'joystick', emoji: '🕹️', name: 'One-life joystick', rarity: 'common' },
  { id: 'squid', emoji: '🦑', name: 'Damp squid', rarity: 'common' },
  { id: 'rainbow', emoji: '🌈', name: 'Smug rainbow', rarity: 'rare' },
  { id: 'crystal', emoji: '🔮', name: 'Lying crystal', rarity: 'rare' },
  { id: 'brain', emoji: '🧠', name: 'Brain in a jar', rarity: 'rare' },
  { id: 'cursedeye', emoji: '🧿', name: 'Cursed eye', rarity: 'rare' },
  { id: 'planet', emoji: '🪐', name: 'Tiny planet', rarity: 'rare' },
  { id: 'pinata', emoji: '🪅', name: 'Mystery piñata', rarity: 'rare' },
  { id: 'hamsa', emoji: '🪬', name: 'Vibe protector', rarity: 'rare' },
  { id: 'tophat', emoji: '🎩', name: 'Stolen top hat', rarity: 'rare' },
  { id: 'crown', emoji: '👑', name: 'Dumpster crown', rarity: 'epic' },
  { id: 'unicorn', emoji: '🦄', name: 'Feral unicorn', rarity: 'epic' },
  { id: 'troll', emoji: '🧌', name: 'Bridge troll', rarity: 'epic' },
  { id: 'galaxy', emoji: '🌌', name: 'Pocket galaxy', rarity: 'epic' },
  { id: 'genie', emoji: '🧞', name: 'Genie (no wishes)', rarity: 'epic' },
  { id: 'sloth', emoji: '🦥', name: 'Productivity sloth', rarity: 'epic' },
];
export function catalogItem(id: string): CatalogItem | undefined {
  return CATALOG.find((item) => item.id === id);
}

/** completedByCategory maps category name to its number of completed tasks. */
export function isUnlocked(item: CatalogItem, completedByCategory: Map<string, number>): boolean {
  if (!item.unlock) return true;
  return (completedByCategory.get(item.unlock.category) ?? 0) >= item.unlock.tasks;
}

export const TROPHIES = CATALOG.filter((item) => item.trophyStreak !== undefined);

export function trophiesEarned(longestStreak: number): CatalogItem[] {
  return TROPHIES.filter((item) => (item.trophyStreak ?? 0) <= longestStreak);
}

/** Temporary items stop counting from this day on. */
export function expiresOn(item: CatalogItem, acquiredDay: DayKey): DayKey | undefined {
  return item.lastsDays === undefined ? undefined : addDays(acquiredDay, item.lastsDays);
}

export function isExpired(item: CatalogItem, acquiredDay: DayKey, today: DayKey): boolean {
  const expiry = expiresOn(item, acquiredDay);
  return expiry !== undefined && today >= expiry;
}

type SeasonEntry = [
  id: string,
  emoji: string,
  name: string,
  rarity: Rarity,
  price: number,
  lastsDays?: number,
];

function unlockable(
  id: string,
  emoji: string,
  name: string,
  rarity: Rarity,
  price: number,
  category: string,
  tasks: number,
): CatalogItem {
  return { id, emoji, name, rarity, price, unlock: { category, tasks } };
}

function treat(
  id: string,
  emoji: string,
  name: string,
  price: number,
  lastsDays: number,
): CatalogItem {
  return { id, emoji, name, rarity: 'common', price, lastsDays };
}

function season(month: number, entries: SeasonEntry[]): CatalogItem[] {
  return entries.map(([id, emoji, name, rarity, price, lastsDays]) => ({
    id,
    emoji,
    name,
    rarity,
    price,
    month,
    ...(lastsDays !== undefined && { lastsDays }),
  }));
}
