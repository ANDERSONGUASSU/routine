import type { DataLayer } from '../../src/data/data-layer';
import type { NotificationPlanItem } from '../../src/domain/notifications/plan.types';
import type {
  NotificationScheduler,
  NotificationStatus,
} from '../../src/features/notifications/notifications.types';
import { makeRoutine } from '../support/fixtures-routine';
import { createRoutineNotificationService } from '../../src/features/notifications/routine-service';

const now = new Date(2026, 4, 20, 7, 0).getTime();

function makeScheduler(): jest.Mocked<NotificationScheduler> {
  return {
    ensureChannels: jest.fn(async () => undefined),
    getStatus: jest.fn<Promise<NotificationStatus>, []>(async () => ({
      permission: 'granted',
      alarm: 'enabled',
      battery: 'disabled',
    })),
    requestPermission: jest.fn(async () => 'granted'),
    openSettings: jest.fn(async () => undefined),
    sendTest: jest.fn(async () => undefined),
    getTriggerNotificationIds: jest.fn(async () => [
      'rotina:routine:routine-1:old',
      'rotina:task:task-1:old',
    ]),
    scheduleReminder: jest.fn<Promise<void>, [item: NotificationPlanItem]>(
      async () => undefined,
    ),
    displayNow: jest.fn<Promise<void>, [item: NotificationPlanItem]>(
      async () => undefined,
    ),
    cancelReminder: jest.fn<Promise<void>, [id: string]>(async () => undefined),
  };
}

describe('routine notification service', () => {
  it('cancels only routine triggers and schedules enabled start/end events', async () => {
    const scheduler = makeScheduler();
    const service = createRoutineNotificationService(scheduler);
    const layer = {
      clock: { now: () => now },
      repositories: {
        routines: { listRoutines: async () => [makeRoutine()] },
        notificationPreferences: {
          get: async () => ({
            enabled: true,
            taskRemindersEnabled: true,
            routineStartEnabled: true,
            routineEndEnabled: true,
            routineCompletedEnabled: true,
            defaultOffsets: [10],
          }),
        },
      },
    } as unknown as DataLayer;

    await service.syncRoutineReminders(layer);

    expect(scheduler.cancelReminder).toHaveBeenCalledWith(
      'rotina:routine:routine-1:old',
    );
    expect(scheduler.cancelReminder).not.toHaveBeenCalledWith(
      'rotina:task:task-1:old',
    );
    expect(scheduler.scheduleReminder).toHaveBeenCalledTimes(2);
  });
});
