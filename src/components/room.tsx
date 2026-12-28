import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import type { PlacedItem } from '@shared/social';

import type { InventoryItem, Task } from '@/db/schema';
import { placeItem, putAwayItem } from '@/db/inventory';
import { completeTask } from '@/db/tasks';
import type { DayKey } from '@/domain/types';
import { catalogItem } from '@/game/catalog';
import { clutterFor } from '@/game/clutter';

import { Bouncing } from './bouncing';
import { DraggableItem, ITEM_SIZE } from './draggable-item';
import { spacing } from './theme';

interface RoomProps {
  creature: string;
  happy: boolean;
  placedItems: InventoryItem[];
  overdueChores: Task[];
  today: DayKey;
}

/** The companion's room. Drag items to move them, or below the room to put them away. */
export function Room({ creature, happy, placedItems, overdueChores, today }: RoomProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  function confirmChore(task: Task) {
    Alert.alert('Overdue chore', `Did you finish "${task.title}"?`, [
      { text: 'Not yet', style: 'cancel' },
      { text: 'Done!', onPress: () => completeTask(task, today) },
    ]);
  }

  return (
    <View style={styles.room} onLayout={(event) => setSize(event.nativeEvent.layout)}>
      <View style={styles.wall} />
      <View style={styles.floor} />

      {size.width > 0 && (
        <>
          {clutterFor(overdueChores.map((task) => task.id)).map((clutter, index) => (
            <Pressable
              key={clutter.taskId}
              onPress={() => confirmChore(overdueChores[index])}
              style={[
                styles.clutter,
                {
                  left: clutter.x * size.width - ITEM_SIZE / 2,
                  top: clutter.y * size.height - ITEM_SIZE / 2,
                },
              ]}
            >
              <Text style={styles.clutterEmoji}>{clutter.emoji}</Text>
            </Pressable>
          ))}

          {placedItems.map((item) => (
            <DraggableItem
              key={item.id}
              emoji={catalogItem(item.itemId)?.emoji ?? '❓'}
              x={item.x ?? 0.5}
              y={item.y ?? 0.5}
              roomWidth={size.width}
              roomHeight={size.height}
              onMove={(x, y) => placeItem(item.id, x, y)}
              onDropBelowRoom={() => putAwayItem(item.id)}
            />
          ))}
        </>
      )}

      {/* The companion is decoration only, so drags reach any item underneath it. */}
      <Bouncing active={happy} style={styles.creature}>
        <Text style={styles.creatureEmoji}>{creature}</Text>
      </Bouncing>
    </View>
  );
}

interface RoomViewProps {
  creature: string;
  happy: boolean;
  items: PlacedItem[];
  clutter: number;
}

/** A look-only version of the room, for visiting a friend's home. */
export function RoomView({ creature, happy, items, clutter }: RoomViewProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const position = (x: number, y: number) => ({
    left: x * size.width - ITEM_SIZE / 2,
    top: y * size.height - ITEM_SIZE / 2,
  });

  return (
    <View style={styles.room} onLayout={(event) => setSize(event.nativeEvent.layout)}>
      <View style={styles.wall} />
      <View style={styles.floor} />

      {size.width > 0 && (
        <>
          {clutterFor(Array.from({ length: clutter }, (_, i) => i)).map((piece) => (
            <View key={piece.taskId} style={[styles.clutter, position(piece.x, piece.y)]}>
              <Text style={styles.clutterEmoji}>{piece.emoji}</Text>
            </View>
          ))}
          {items.map((item, index) => (
            <Text key={index} style={[styles.item, position(item.x, item.y)]}>
              {catalogItem(item.itemId)?.emoji ?? '❓'}
            </Text>
          ))}
        </>
      )}

      <Bouncing active={happy} style={styles.creature}>
        <Text style={styles.creatureEmoji}>{creature}</Text>
      </Bouncing>
    </View>
  );
}

const styles = StyleSheet.create({
  room: {
    aspectRatio: 0.9,
    borderRadius: 12,
    overflow: 'visible',
  },
  wall: {
    flex: 55,
    backgroundColor: '#F3E9DC',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  floor: {
    flex: 45,
    backgroundColor: '#C8A27A',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  creature: {
    position: 'absolute',
    bottom: spacing.xl,
    alignSelf: 'center',
    pointerEvents: 'none',
  },
  creatureEmoji: {
    fontSize: 64,
  },
  clutter: {
    position: 'absolute',
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clutterEmoji: {
    fontSize: 32,
  },
  item: {
    position: 'absolute',
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    fontSize: 40,
    textAlign: 'center',
  },
});
