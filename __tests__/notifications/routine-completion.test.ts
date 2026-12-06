import type { DataLayer } from '../../src/data/data-layer';
import type { TaskOccurrenceWithTask } from '../../src/data/tasks/occurrences.mappers';
import { notifyIfRoutineTasksCompleted } from '../../src/features/dashboard/lib/notify-routine-completed';
import { routineCompletionService } from '../../src/features/notifications/routine-completion-service';
import {
  makeInstance,
  makeOccurrence,
  makeRoutine,
} from '../support/fixtures-routine';

jest.mock(
  '../../src/features/notifications/routine-completion-service',
  () => ({
    routineCompletionService: {
      notifyRoutineCompleted: jest.fn(async () => undefined),
    },
  }),
);

function occurrence(
  overrides: Partial<TaskOccurrenceWithTask> = {},
): TaskOccurrenceWithTask {
  return {
    ...makeOccurrence(),
    title: 'Read',
    isRequired: true,
    ...overrides,
  };
}

describe('notifyIfRoutineTasksCompleted', () => {
  beforeEach(() => {
    jest.mocked(routineCompletionService.notifyRoutineCompleted).mockClear();
  });

  it('notifies only on a required task transition completing all required tasks', async () => {
    const layer = {
      repositories: {
        occurrences: {
          listByInstance: jest.fn(async () => [
            occurrence({ status: 'done' }),
            occurrence({ id: 'occ-2', taskId: 'task-2', status: 'done' }),
          ]),
        },
        instances: { getInstance: jest.fn(async () => makeInstance()) },
        routines: { getRoutine: jest.fn(async () => makeRoutine()) },
      },
    } as unknown as DataLayer;

    await notifyIfRoutineTasksCompleted(
      layer,
      occurrence({ status: 'pending' }),
    );

    expect(
      routineCompletionService.notifyRoutineCompleted,
    ).toHaveBeenCalledWith(layer, makeRoutine(), makeInstance());
  });

  it('does not notify when unchecking or when another required task remains open', async () => {
    const layer = {
      repositories: {
        occurrences: {
          listByInstance: jest.fn(async () => [
            occurrence({ status: 'done' }),
            occurrence({ id: 'occ-2', status: 'pending' }),
          ]),
        },
        instances: { getInstance: jest.fn(async () => makeInstance()) },
        routines: { getRoutine: jest.fn(async () => makeRoutine()) },
      },
    } as unknown as DataLayer;

    await notifyIfRoutineTasksCompleted(
      layer,
      occurrence({ status: 'pending' }),
    );
    await notifyIfRoutineTasksCompleted(layer, occurrence({ status: 'done' }));

    expect(
      routineCompletionService.notifyRoutineCompleted,
    ).not.toHaveBeenCalled();
  });
});
