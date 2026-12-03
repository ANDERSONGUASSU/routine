import type {
  Routine,
  RoutineInstance,
  TaskOccurrence,
} from '../../src/domain/routine/types';

export const NOW = 1_700_000_000_000;
export const TODAY = '2026-05-20';

export function makeRoutine(o: Partial<Routine> = {}): Routine {
  return {
    id: 'routine-1',
    name: 'Morning',
    startMin: 480,
    endMin: 540,
    enabled: true,
    color: null,
    icon: null,
    position: 0,
    blockPolicy: 'inherit',
    createdAt: NOW,
    updatedAt: NOW,
    deletedAt: null,
    ...o,
  };
}

export function makeInstance(
  o: Partial<RoutineInstance> = {},
): RoutineInstance {
  return {
    id: 'instance-1',
    routineId: 'routine-1',
    localDate: TODAY,
    plannedStart: 480,
    plannedEnd: 540,
    state: 'waiting',
    startedAt: null,
    endedAt: null,
    createdAt: NOW,
    updatedAt: NOW,
    ...o,
  };
}

export function makeOccurrence(
  o: Partial<TaskOccurrence> = {},
): TaskOccurrence {
  return {
    id: 'occ-1',
    taskId: 'task-1',
    routineInstanceId: 'instance-1',
    scheduledDate: TODAY,
    originDate: TODAY,
    kind: 'regular',
    scheduledAt: null,
    status: 'pending',
    completedAt: null,
    carriedFromId: null,
    transferredToId: null,
    transferredFromId: null,
    notes: null,
    createdAt: NOW,
    updatedAt: NOW,
    ...o,
  };
}
