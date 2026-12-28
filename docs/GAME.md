# Game Design: Companion in a Home

A small creature lives in a room you furnish. Finishing tasks makes it grow and earns things for its home. Neglecting chores makes it mopey and clutters the room, but it never dies.

The game layer only _reads_ the task engine's output (events, streak, level, overdue chores). The one thing it adds is storage for what you own.

## Companion

- **Hatching:** you start with an egg. Your first completed task hatches it, and you **pick a species** (bird, dragon or plant) and name it.
- **Growth stages** follow your level: Baby (Lv 1) → Kid (Lv 4) → Teen (Lv 7) → Adult (Lv 10). Placeholder art is one emoji per stage for each species.
- **Mood** is computed fresh every time and never stored:

  | Mood     | When                                 |
  | -------- | ------------------------------------ |
  | Thriving | daily goal hit                       |
  | Happy    | at least one task done today         |
  | Waiting  | nothing yet today, no overdue chores |
  | Mopey    | required chores overdue              |

  Mood gives a **small bonus but never a penalty**: coins earned on a Thriving day get +10%.

## Home

- **One room, free drag-and-drop:** drag owned items anywhere in the room. Positions are stored as fractions of the room size, so the layout fits any screen.
- **Clutter mirrors real life:** every overdue _required_ task puts a clutter item (🧦 📦 🍽️) in the room, and finishing the chore clears it.
- **Later:** a garden or second room unlocks at a higher level.

## Economy

- **Coins:** 1 coin per point earned, plus the daily goal bonus. The balance is coins earned (from task events) minus coins spent (purchases).
- **Shop:** decor items bought with coins.
- **Category unlocks:** each category unlocks its own themed items after a milestone, for example 10 Hobby tasks unlocks the easel 🎨 in the shop and in the gift pool. This gives optional categories unique rewards without needing extra currencies.
  - Household → furniture
  - Hobby → art and decor
  - Self care → toys and outfits for the companion
- **Daily gift 🎁:** hitting the daily goal unlocks a gift box with a random item. Rarer items are less likely (common 70 / rare 25 / epic 5). It must be opened that day. Some collectibles (🦆 🌈 👑 …) can only come from gifts. This is the surprise mechanic.
- **Collection screen:** every item in the catalog, with owned items shown and unowned ones as silhouettes.

## New data

- `companion`: species, name, hatched day (a single row)
- `inventory`: item id, source (shop or gift), coins spent, day acquired, and its x, y spot in the room (0–1, or empty when put away)
- The item catalog lives in code (`src/game/catalog.ts`): id, emoji, name, price, rarity, and an optional category unlock.

## Build order

1. **Companion:** hatching and naming, stages, mood, shown on the Today screen.
2. **Home:** room view with drag-and-drop, clutter, coins, shop, inventory.
3. **Surprises & collecting:** daily gift, category unlocks, collection screen.

## Revisit with the graphics pass

- **Free placement vs. tile grid:** we're keeping free drag-and-drop for now and may switch to a tile grid with the art upgrade. Positions are already stored as 0–1 fractions, so tiles would mostly mean snapping to the nearest tile on drop.
