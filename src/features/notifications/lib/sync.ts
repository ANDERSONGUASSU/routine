import type { DataLayer } from '../../../data/data-layer';
import { notificationService } from '../service';
import { routineNotificationService } from '../routine-service';

export async function syncNotifications(layer: DataLayer): Promise<void> {
  await notificationService.syncTaskReminders(layer);
  await routineNotificationService.syncRoutineReminders(layer);
}
