import type { DataLayer } from '../../data/data-layer';
import type { Routine, Task } from '../../domain/routine/types';
import { buildTaskReminderPlan } from '../../domain/notifications/plan';
import type { NotificationScheduler } from './notifications.types';
import { notificationScheduler } from './lib/notify-kit';
import {
  cancelTaskTriggers,
  schedulePlan,
  TASK_TRIGGER_PREFIX,
} from './lib/reminder-sync';

const MAX_TASK_TRIGGERS = 44;

export interface NotificationService {
  scheduleTaskReminders(
    layer: DataLayer,
    routine: Routine,
    task: Task,
  ): Promise<void>;
  cancelTaskReminders(taskId: string): Promise<void>;
  syncTaskReminders(layer: DataLayer): Promise<void>;
}

export function createNotificationService(
  scheduler: NotificationScheduler,
): NotificationService {
  return {
    async scheduleTaskReminders(layer, routine, task) {
      let enabled: boolean;
      try {
        const preferences =
          await layer.repositories.notificationPreferences.get();
        enabled = preferences.enabled && preferences.taskRemindersEnabled;
      } catch {
        return;
      }
      const activeCount = await cancelTaskTriggers(
        scheduler,
        `${TASK_TRIGGER_PREFIX}${task.id}:`,
      );
      if (activeCount === null || !enabled) return;
      const plan = buildTaskReminderPlan(layer.clock.now(), routine, task);
      await schedulePlan(
        scheduler,
        plan.slice(0, Math.max(0, MAX_TASK_TRIGGERS - activeCount)),
      );
    },

    async cancelTaskReminders(taskId) {
      await cancelTaskTriggers(scheduler, `${TASK_TRIGGER_PREFIX}${taskId}:`);
    },

    async syncTaskReminders(layer) {
      let tasks: Task[];
      let routines: Routine[];
      let enabled: boolean;
      try {
        const [loadedTasks, loadedRoutines, preferences] = await Promise.all([
          layer.repositories.tasks.listAllTasks(),
          layer.repositories.routines.listRoutines(),
          layer.repositories.notificationPreferences.get(),
        ]);
        tasks = loadedTasks;
        routines = loadedRoutines;
        enabled = preferences.enabled && preferences.taskRemindersEnabled;
      } catch {
        return;
      }
      if ((await cancelTaskTriggers(scheduler, TASK_TRIGGER_PREFIX)) === null)
        return;
      if (!enabled) return;
      const byId = new Map(routines.map(routine => [routine.id, routine]));
      const plan = tasks.flatMap(task => {
        const routine = task.routineId ? byId.get(task.routineId) : undefined;
        return routine
          ? buildTaskReminderPlan(layer.clock.now(), routine, task)
          : [];
      });
      plan.sort((first, second) => first.scheduledAt - second.scheduledAt);
      await schedulePlan(scheduler, plan.slice(0, MAX_TASK_TRIGGERS));
    },
  };
}

export const notificationService = createNotificationService(
  notificationScheduler,
);
