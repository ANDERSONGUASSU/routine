import type { DataLayer } from '../../src/data/data-layer';
import type { NotificationPlanItem } from '../../src/domain/notifications/plan.types';
import type {
  NotificationScheduler,
  NotificationStatus,
} from '../../src/features/notifications/notifications.types';
import { createRoutineCompletionService } from '../../src/features/notifications/routine-completion-service';
import { makeInstance, makeRoutine } from '../support/fixtures-routine';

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
    getTriggerNotificationIds: jest.fn(async () => []),
    scheduleReminder: jest.fn<Promise<void>, [item: NotificationPlanItem]>(
      async () => undefined,
    ),
    displayNow: jest.fn<Promise<void>, [item: NotificationPlanItem]>(
      async () => undefined,
    ),
    cancelReminder: jest.fn<Promise<void>, [id: string]>(async () => undefined),
  };
}

describe('routine completion service', () => {
  it('sends a stable immediate notification only when enabled', async () => {
    const scheduler = makeScheduler();
    const service = createRoutineCompletionService(scheduler);
    const preferences = {
      enabled: true,
      taskRemindersEnabled: true,
      routineStartEnabled: true,
      routineEndEnabled: true,
      routineCompletedEnabled: true,
      defaultOffsets: [10],
    };
    const layer = {
      clock: { now: () => 1_700_000_000_000 },
      repositories: {
        notificationPreferences: { get: async () => preferences },
      },
    } as unknown as DataLayer;

    await service.notifyRoutineCompleted(layer, makeRoutine(), makeInstance());
    expect(scheduler.displayNow).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'rotina:routine:routine-1:completed:instance-1',
      }),
    );
    scheduler.displayNow.mockClear();
    preferences.routineCompletedEnabled = false;
    await service.notifyRoutineCompleted(layer, makeRoutine(), makeInstance());
    expect(scheduler.displayNow).not.toHaveBeenCalled();
  });
});
