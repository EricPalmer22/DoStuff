import { Column, LinearProgressIndicator, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  cornerRadius,
  fillMaxSize,
  fillMaxWidth,
  paddingAll,
  width,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';

export interface TodayWidgetProps {
  creature: string;
  streak: number;
  doneToday: boolean;
  todayPoints: number;
  dailyGoal: number;
  dueCount: number;
}

// Runs in the widget's own runtime: it can only use its props and what's declared inside it.
const TodayWidget = (props: TodayWidgetProps) => {
  'widget';
  const streakColor = props.doneToday ? '#FF3D7F' : '#6B6185';
  const dueText =
    props.dueCount === 0
      ? 'All caught up!'
      : `${props.dueCount} task${props.dueCount === 1 ? '' : 's'} due today`;

  return (
    <Row
      verticalAlignment="center"
      modifiers={[fillMaxSize(), cornerRadius(24), background('#120B1E'), paddingAll(16)]}
    >
      <Text style={{ fontSize: 44 }}>{props.creature}</Text>
      <Spacer modifiers={[width(16)]} />
      <Column modifiers={[fillMaxWidth()]}>
        <Text color={streakColor} style={{ fontSize: 18, fontWeight: 'bold' }}>
          {`🔥 ${props.streak} day streak`}
        </Text>
        <Text color="#9A8FB5" style={{ fontSize: 13 }}>
          {`${props.todayPoints} / ${props.dailyGoal} points today`}
        </Text>
        <LinearProgressIndicator
          progress={Math.min(1, props.todayPoints / props.dailyGoal)}
          color="#B44CFF"
          trackColor="#2A1745"
          modifiers={[fillMaxWidth()]}
        />
        <Text color="#EDE6FF" style={{ fontSize: 13 }}>
          {dueText}
        </Text>
      </Column>
    </Row>
  );
};

export default createWidget('TodayWidget', TodayWidget, {
  creature: '🥚',
  streak: 0,
  doneToday: false,
  todayPoints: 0,
  dailyGoal: 50,
  dueCount: 0,
});
