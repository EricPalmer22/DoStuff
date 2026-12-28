import type { TodayWidgetProps } from '@/widgets/today-widget';

/**
 * Pushes fresh data to the home screen widget. The widget module is loaded lazily because it
 * only exists in builds made after the widget was added (not in Expo Go or older builds).
 */
export function updateTodayWidget(props: TodayWidgetProps) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- loaded lazily on purpose
    const { default: TodayWidget } = require('@/widgets/today-widget');
    TodayWidget.updateSnapshot(props);
  } catch (error) {
    console.info('Home screen widget unavailable:', error);
  }
}
