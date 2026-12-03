import type { CloseInstanceDeps } from '../../../src/data/routines/close-instance.types';
import type { TaskOccurrenceWithTask } from '../../../src/data/tasks/occurrences.mappers';
import type {
  RoutineInstance,
  Task,
  TaskOccurrence,
} from '../../../src/domain/routine/types';
import { deterministicIds, fixedClock } from './fixed-clock';

export interface CloseLog {
  status: { id: string; status: TaskOccurrence['status']; now: number }[];
  moved: { id: string; instanceId: string | null; now: number }[];
  rescheduled: { id: string; scheduledDate: string; now: number }[];
  inserted: TaskOccurrence[];
  materialized: string[];
}

export interface CloseOptions {
  pending: TaskOccurrence[];
  tasks?: Task[];
  instances?: RoutineInstance[];
  carryCount?: number;
  maxCarryDays?: number;
}

export interface CloseFakes {
  deps: CloseInstanceDeps;
  log: CloseLog;
  occurrences: TaskOccurrenceWithTask[];
}

function asWithTask(occurrence: TaskOccurrence): TaskOccurrenceWithTask {
  return { ...occurrence, title: occurrence.taskId, isRequired: true };
}

export function makeCloseFakes(options: CloseOptions): CloseFakes {
  const occurrences = options.pending.map(asWithTask);
  const tasks = options.tasks ?? [];
  const instances = options.instances ?? [];
  const log: CloseLog = {
    status: [],
    moved: [],
    rescheduled: [],
    inserted: [],
    materialized: [],
  };
  const find = (id: string) => occurrences.find(item => item.id === id);

  const deps: CloseInstanceDeps = {
    occurrences: {
      listPendingByInstance: async instanceId =>
        occurrences.filter(
          item =>
            item.routineInstanceId === instanceId && item.status === 'pending',
        ),
      countPendingCarryByTask: async () => options.carryCount ?? 0,
      updateStatus: async (id, status, now) => {
        log.status.push({ id, status, now });
        const item = find(id);
        if (item) item.status = status;
      },
      insertOccurrence: async occurrence => {
        log.inserted.push(occurrence);
        occurrences.push(asWithTask(occurrence));
      },
      moveToInstance: async (id, instanceId, now) => {
        log.moved.push({ id, instanceId, now });
        const item = find(id);
        if (item) item.routineInstanceId = instanceId;
      },
      setScheduledDate: async (id, scheduledDate, now) => {
        log.rescheduled.push({ id, scheduledDate, now });
        const item = find(id);
        if (item) item.scheduledDate = scheduledDate;
      },
    },
    tasks: { getTask: async id => tasks.find(task => task.id === id) ?? null },
    instances: {
      listInstancesByDate: async day =>
        instances.filter(item => item.localDate === day),
    },
    settings: { getMaxCarryDays: async () => options.maxCarryDays ?? 7 },
    materialize: async day => {
      log.materialized.push(day);
    },
    clock: fixedClock,
    ids: deterministicIds(),
  };

  return { deps, log, occurrences };
}
