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
- **Shop:** decor items bought with coins, in three sections, so there's always something new to work toward:
  - **This month's collection:** every month has its own seasonal set (spooky in October, holidays in December, and so on). These items are only sold during their month and are kept forever once bought. Next year's season can add new pieces.
  - **This week:** 4 permanent items and 3 temporary treats, picked from the everyday catalog. They're the same all week and change every Monday.
  - **Unlockables:** the category unlock items below, always listed.
- **Temporary treats:** cheap items that are temporary by nature (💐 🎈 🎂 🍕 🎃), which leave the room after a few days. They give coins a short-term use alongside saving up for permanent pieces. An expired item stays in the inventory history, so the coins spent still count, but it no longer appears in the room.
- **Category unlocks:** each category unlocks its own themed items after a milestone, for example 10 Hobby tasks unlocks the easel 🎨 in the shop and in the gift pool. This gives optional categories unique rewards without needing extra currencies.
  - Household → furniture
  - Hobby → art and decor
  - Self care → toys and outfits for the companion
- **Daily gift 🎁:** hitting the daily goal unlocks a gift box with a random item. Rarer items are less likely (common 70 / rare 25 / epic 5). It must be opened that day. Gifts are never temporary, and seasonal items can only drop during their month. Some collectibles (🦆 🌈 👑 …) can only come from gifts. This is the surprise mechanic.
- **Streak trophies:** 🥉 30 days, 🥈 100 days and 🏆 365 days. They're awarded once your longest streak reaches each mark and stay forever, even if a later streak breaks. They can't be bought or gifted.
- **Collection screen:** every lasting item, grouped into everyday items and the 12 monthly sets, starting from the current month. Owned items are shown, and unowned ones as silhouettes that say where to get them. Temporary treats don't count toward the collection.

## New data

- `companion`: species, name, hatched day (a single row)
- `inventory`: item id, source (shop or gift), coins spent, day acquired, and its x, y spot in the room (0–1, or empty when put away)
- The item catalog lives in code (`src/game/catalog.ts`): id, emoji, name, price, rarity, an optional category unlock, `lastsDays` for temporary items, and `month` for seasonal ones. Expiry is worked out from the purchase day and `lastsDays`, so it needs no extra column.

## Build order

1. **Companion:** hatching and naming, stages, mood, shown on the Today screen.
2. **Home:** room view with drag-and-drop, clutter, coins, shop, inventory.
3. **Surprises & collecting:** daily gift, category unlocks, collection screen.

## Revisit with the graphics pass

- **Free placement vs. tile grid:** we're keeping free drag-and-drop for now and may switch to a tile grid with the art upgrade. Positions are already stored as 0–1 fractions, so tiles would mostly mean snapping to the nearest tile on drop.
