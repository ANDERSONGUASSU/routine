import type { DataLayer } from '../../data/data-layer';
import { buildRoutineReminderPlan } from '../../domain/notifications/routine-plan';
import type { NotificationScheduler } from './notifications.types';
import { notificationScheduler } from './lib/notify-kit';
import { schedulePlan } from './lib/reminder-sync';

const ROUTINE_PREFIX = 'rotina:routine:';
const MAX_ROUTINE_TRIGGERS = 6;

async function cancelRoutineTriggers(
  scheduler: NotificationScheduler,
): Promise<boolean> {
  try {
    const ids = await scheduler.getTriggerNotificationIds();
    await Promise.all(
      ids
        .filter(id => id.startsWith(ROUTINE_PREFIX))
        .map(id => scheduler.cancelReminder(id)),
    );
    return true;
  } catch {
    return false;
  }
}

export interface RoutineNotificationService {
  syncRoutineReminders(layer: DataLayer): Promise<void>;
}

export function createRoutineNotificationService(
  scheduler: NotificationScheduler,
): RoutineNotificationService {
  return {
    async syncRoutineReminders(layer) {
      try {
        const [routines, preferences] = await Promise.all([
          layer.repositories.routines.listRoutines(),
          layer.repositories.notificationPreferences.get(),
        ]);
        if (!(await cancelRoutineTriggers(scheduler))) return;
        if (!preferences.enabled) return;
        const settings = {
          enabled: preferences.enabled,
          routineStartEnabled: preferences.routineStartEnabled,
          routineEndEnabled: preferences.routineEndEnabled,
        };
        const plan = routines.flatMap(routine =>
          buildRoutineReminderPlan(layer.clock.now(), routine, settings),
        );
        plan.sort((first, second) => first.scheduledAt - second.scheduledAt);
        await schedulePlan(scheduler, plan.slice(0, MAX_ROUTINE_TRIGGERS));
      } catch {
        return;
      }
    },
  };
}

export const routineNotificationService = createRoutineNotificationService(
  notificationScheduler,
);
