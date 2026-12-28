// This file is required for Expo/React Native SQLite migrations - https://orm.drizzle.team/quick-sqlite/expo

import journal from './meta/_journal.json';
import m0000 from './0000_init.sql';
import m0001 from './0001_seed_categories.sql';
import m0002 from './0002_event_effort.sql';
import m0003 from './0003_companions.sql';
import m0004 from './0004_inventory.sql';
import m0005 from './0005_inventory_source.sql';
import m0006 from './0006_settings.sql';
import m0007 from './0007_onboarded.sql';
import m0008 from './0008_vibration.sql';
import m0009 from './0009_rename_exercise.sql';
import m0010 from './0010_event_target_reached.sql';
import m0011 from './0011_undo_and_chore_reminders.sql';
import m0012 from './0012_social.sql';
import m0013 from './0013_room_styles.sql';

  export default {
    journal,
    migrations: {
      m0000,
m0001,
m0002,
m0003,
m0004,
m0005,
m0006,
m0007,
m0008,
m0009,
m0010,
m0011,
m0012,
m0013
    }
  }
  