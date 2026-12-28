import type * as BackgroundTaskModule from 'expo-background-task';
import type * as TaskManagerModule from 'expo-task-manager';

import { refreshTodayWidget } from './widget';

const WIDGET_REFRESH_TASK = 'widget-refresh';
const REFRESH_EVERY_MINUTES = 30;

/**
 * Refreshes the widget every half hour or so, so it rolls over to the new day without the app
 * being opened. Android decides the exact timing. Builds without the native module skip this.
 */
function startWidgetRefresh() {
  try {
    /* eslint-disable @typescript-eslint/no-require-imports -- loaded lazily on purpose */
    const BackgroundTask: typeof BackgroundTaskModule = require('expo-background-task');
    const TaskManager: typeof TaskManagerModule = require('expo-task-manager');
    /* eslint-enable @typescript-eslint/no-require-imports */

    TaskManager.defineTask(WIDGET_REFRESH_TASK, async () => {
      try {
        refreshTodayWidget();
        return BackgroundTask.BackgroundTaskResult.Success;
      } catch (error) {
        console.error('Widget refresh failed:', error);
        return BackgroundTask.BackgroundTaskResult.Failed;
      }
    });
    BackgroundTask.registerTaskAsync(WIDGET_REFRESH_TASK, {
      minimumInterval: REFRESH_EVERY_MINUTES,
    }).catch((error) => console.info('Widget refresh unavailable:', error));
  } catch (error) {
    console.info('Widget refresh unavailable:', error);
  }
}

startWidgetRefresh();
