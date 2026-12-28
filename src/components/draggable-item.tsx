import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

export const ITEM_SIZE = 48;

interface DraggableItemProps {
  emoji: string;
  x: number;
  y: number;
  roomWidth: number;
  roomHeight: number;
  onMove: (x: number, y: number) => void;
  onDropBelowRoom: () => void;
}

export function DraggableItem({
  emoji,
  x,
  y,
  roomWidth,
  roomHeight,
  onMove,
  onDropBelowRoom,
}: DraggableItemProps) {
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);

  // Clear the drag offset once the saved position arrives, so the item doesn't jump back.
  useEffect(() => {
    dragX.set(0);
    dragY.set(0);
  }, [x, y, dragX, dragY]);

  const pan = usePanGesture({
    runOnJS: true,
    onUpdate: (event) => {
      dragX.set(event.translationX);
      dragY.set(event.translationY);
    },
    onDeactivate: (event) => {
      const newX = clamp(x + event.translationX / roomWidth);
      const newY = y + event.translationY / roomHeight;

      if (newY > 1) {
        onDropBelowRoom();
      } else if (newX === x && clamp(newY) === y) {
        dragX.set(0);
        dragY.set(0);
      } else {
        onMove(newX, clamp(newY));
      }
    },
  });

  const dragStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: dragX.get() }, { translateY: dragY.get() }],
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.Text
        style={[
          styles.item,
          { left: x * roomWidth - ITEM_SIZE / 2, top: y * roomHeight - ITEM_SIZE / 2 },
          dragStyle,
        ]}
      >
        {emoji}
      </Animated.Text>
    </GestureDetector>
  );
}

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

const styles = StyleSheet.create({
  item: {
    position: 'absolute',
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    fontSize: 40,
    textAlign: 'center',
  },
});
