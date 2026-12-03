import type { TransferOccurrenceDeps } from '../../../src/data/tasks/transfer-occurrence';
import type {
  RoutineInstance,
  Task,
  TaskOccurrence,
} from '../../../src/domain/routine/types';
import { deterministicIds, fixedClock } from './fixed-clock';

export interface TransferLog {
  moved: { id: string; instanceId: string | null; now: number }[];
  rescheduled: { id: string; scheduledDate: string; now: number }[];
  status: { id: string; status: TaskOccurrence['status']; now: number }[];
  inserted: TaskOccurrence[];
  materialized: string[];
}

export interface TransferOptions {
  occurrence: TaskOccurrence | null;
  tasks?: Task[];
  instances?: RoutineInstance[];
}

export interface TransferFakes {
  deps: TransferOccurrenceDeps;
  log: TransferLog;
  occurrence: TaskOccurrence | null;
}

export function makeTransferFakes(options: TransferOptions): TransferFakes {
  const occurrence = options.occurrence ? { ...options.occurrence } : null;
  const tasks = options.tasks ?? [];
  const instances = options.instances ?? [];
  const log: TransferLog = {
    moved: [],
    rescheduled: [],
    status: [],
    inserted: [],
    materialized: [],
  };

  const deps: TransferOccurrenceDeps = {
    occurrences: {
      getById: async () => occurrence,
      moveToInstance: async (id, instanceId, now) => {
        log.moved.push({ id, instanceId, now });
        if (occurrence) occurrence.routineInstanceId = instanceId;
      },
      setScheduledDate: async (id, scheduledDate, now) => {
        log.rescheduled.push({ id, scheduledDate, now });
        if (occurrence) occurrence.scheduledDate = scheduledDate;
      },
      updateStatus: async (id, status, now) => {
        log.status.push({ id, status, now });
        if (occurrence) occurrence.status = status;
      },
      insertOccurrence: async item => {
        log.inserted.push(item);
      },
    },
    tasks: { getTask: async id => tasks.find(task => task.id === id) ?? null },
    instances: {
      listInstancesByDate: async day =>
        instances.filter(item => item.localDate === day),
      getInstance: async id => instances.find(item => item.id === id) ?? null,
    },
    materialize: async day => {
      log.materialized.push(day);
    },
    clock: fixedClock,
    ids: deterministicIds(),
  };

  return { deps, log, occurrence };
}
