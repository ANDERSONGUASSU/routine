import type { ReconcileDeps } from '../../../src/domain/routine/reconcile';
import type {
  RoutineInstance,
  RoutineInstanceState,
} from '../../../src/domain/routine/types';

export const TODAY = '2026-03-10';

// Local-time constructor keeps dates deterministic regardless of TZ.
export function localTime(dayOffset: number, hour = 12): number {
  return new Date(2026, 2, 10 + dayOffset, hour, 0, 0, 0).getTime();
}

export function makeInstance(
  overrides: Partial<RoutineInstance> & Pick<RoutineInstance, 'id'>,
): RoutineInstance {
  return {
    routineId: 'routine-1',
    localDate: TODAY,
    plannedStart: localTime(0, 8),
    plannedEnd: localTime(0, 9),
    state: 'waiting',
    startedAt: null,
    endedAt: null,
    createdAt: localTime(0, 7),
    updatedAt: localTime(0, 7),
    ...overrides,
  };
}

export interface ReconcileLog {
  materialized: string[];
  listed: string[];
  saved: { id: string; state: RoutineInstanceState; now: number }[];
  lastDates: string[];
  reconciled: { at: number; today: string }[];
}

export interface FakeDepsOptions {
  last?: string | null;
  instances?: RoutineInstance[];
  pending?: Record<string, number>;
  withCallback?: boolean;
}

export interface FakeDeps {
  deps: ReconcileDeps;
  log: ReconcileLog;
  setPending(instanceId: string, value: number): void;
}

export function fakeDeps(options: FakeDepsOptions = {}): FakeDeps {
  const instances = options.instances ?? [];
  const pending = new Map(Object.entries(options.pending ?? {}));
  const log: ReconcileLog = {
    materialized: [],
    listed: [],
    saved: [],
    lastDates: [],
    reconciled: [],
  };
  let last = options.last ?? null;

  const deps: ReconcileDeps = {
    materialize: async day => {
      log.materialized.push(day);
    },
    getLastReconciledDate: async () => last,
    setLastReconciledDate: async day => {
      last = day;
      log.lastDates.push(day);
    },
    listInstances: async day => {
      log.listed.push(day);
      return instances.filter(item => item.localDate === day);
    },
    countRequiredPending: async id => pending.get(id) ?? 0,
    saveInstanceState: async (id, state, now) => {
      log.saved.push({ id, state, now });
      for (const item of instances) {
        if (item.id === id) item.state = state;
      }
    },
  };

  if (options.withCallback !== false) {
    deps.onReconciled = info => {
      log.reconciled.push(info);
    };
  }

  return {
    deps,
    log,
    setPending: (instanceId, value) => pending.set(instanceId, value),
  };
}
