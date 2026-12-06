import type { DataLayer } from '../../src/data/data-layer';
import type { NotificationPlanItem } from '../../src/domain/notifications/plan.types';
import { createNotificationService } from '../../src/features/notifications/service';
import type {
  NotificationScheduler,
  NotificationStatus,
} from '../../src/features/notifications/notifications.types';
import { makeRoutine } from '../support/fixtures-routine';
import { makeTask } from '../support/fixtures';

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
      'other:notification',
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

describe('notification service', () => {
  it('cancels only the task triggers being replaced, then schedules stable IDs', async () => {
    const scheduler = makeScheduler();
    const service = createNotificationService(scheduler);
    const layer = {
      clock: { now: () => now },
      repositories: {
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
    const task = makeTask({
      id: 'task-1',
      routineId: 'routine-1',
      rrule: null,
      dtstart: '2026-05-20',
      dueTimeMin: 480,
      reminderOffsets: [5],
    });

    await service.scheduleTaskReminders(layer, makeRoutine(), task);

    expect(scheduler.cancelReminder).toHaveBeenCalledWith(
      'rotina:task:task-1:old',
    );
    expect(scheduler.cancelReminder).not.toHaveBeenCalledWith(
      'other:notification',
    );
    expect(scheduler.scheduleReminder).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'rotina:task:task-1:2026-05-20:5' }),
    );
  });

  it('cancels reminders without scheduling when task reminders are disabled', async () => {
    const scheduler = makeScheduler();
    const service = createNotificationService(scheduler);
    const layer = {
      clock: { now: () => now },
      repositories: {
        notificationPreferences: {
          get: async () => ({
            enabled: false,
            taskRemindersEnabled: true,
            routineStartEnabled: true,
            routineEndEnabled: true,
            routineCompletedEnabled: true,
            defaultOffsets: [10],
          }),
        },
      },
    } as unknown as DataLayer;

    await service.scheduleTaskReminders(
      layer,
      makeRoutine(),
      makeTask({ id: 'task-1', routineId: 'routine-1' }),
    );

    expect(scheduler.cancelReminder).toHaveBeenCalledWith(
      'rotina:task:task-1:old',
    );
    expect(scheduler.scheduleReminder).not.toHaveBeenCalled();
  });
});
