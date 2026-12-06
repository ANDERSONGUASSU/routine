import type { NotificationPlanItem } from '../../../domain/notifications/plan.types';
import type { NotificationScheduler } from '../notifications.types';

export const TASK_TRIGGER_PREFIX = 'rotina:task:';

export async function cancelTaskTriggers(
  scheduler: NotificationScheduler,
  prefix: string,
): Promise<number | null> {
  try {
    const ids = await scheduler.getTriggerNotificationIds();
    const matches = ids.filter(id => id.startsWith(prefix));
    await Promise.all(matches.map(id => scheduler.cancelReminder(id)));
    return ids.filter(
      id => id.startsWith(TASK_TRIGGER_PREFIX) && !matches.includes(id),
    ).length;
  } catch {
    return null;
  }
}

export async function schedulePlan(
  scheduler: NotificationScheduler,
  items: NotificationPlanItem[],
): Promise<void> {
  for (const item of items) {
    try {
      await scheduler.scheduleReminder(item);
    } catch {
      continue;
    }
  }
}
