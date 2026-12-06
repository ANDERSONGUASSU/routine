import type { DataLayer } from '../../data/data-layer';
import type { Routine, RoutineInstance } from '../../domain/routine/types';
import type { NotificationPlanItem } from '../../domain/notifications/plan.types';
import type { NotificationScheduler } from './notifications.types';
import { notificationScheduler } from './lib/notify-kit';

const ROUTINE_CHANNEL_ID = 'rotina-routines';

function completionItem(
  now: number,
  routine: Routine,
  instance: RoutineInstance,
): NotificationPlanItem {
  return {
    id: `rotina:routine:${routine.id}:completed:${instance.id}`,
    entityId: routine.id,
    type: 'routine',
    offset: 0,
    reference: 'routineCompleted',
    title: 'Rotina concluída',
    body: `Todas as tarefas obrigatórias de ${routine.name} foram concluídas.`,
    channelId: ROUTINE_CHANNEL_ID,
    channelName: 'Rotinas',
    scheduledAt: now,
  };
}

export interface RoutineCompletionService {
  notifyRoutineCompleted(
    layer: DataLayer,
    routine: Routine,
    instance: RoutineInstance,
  ): Promise<void>;
}

export function createRoutineCompletionService(
  scheduler: NotificationScheduler,
): RoutineCompletionService {
  return {
    async notifyRoutineCompleted(layer, routine, instance) {
      try {
        const preferences =
          await layer.repositories.notificationPreferences.get();
        if (!preferences.enabled || !preferences.routineCompletedEnabled)
          return;
        await scheduler.displayNow(
          completionItem(layer.clock.now(), routine, instance),
        );
      } catch {
        return;
      }
    },
  };
}

export const routineCompletionService = createRoutineCompletionService(
  notificationScheduler,
);
