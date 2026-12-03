import {
  compareLocalDates,
  eachLocalDate,
  toLocalDate,
} from '../../core/dates';
import type { RoutineInstance, RoutineInstanceState } from './types';
import { pickNextRoutine } from './next-instance';
import { persistedStateFor } from './state';

export interface ReconcileDeps {
  materialize(day: string): Promise<void>;
  getLastReconciledDate(): Promise<string | null>;
  setLastReconciledDate(day: string): Promise<void>;
  listInstances(day: string): Promise<RoutineInstance[]>;
  countRequiredPending(instanceId: string): Promise<number>;
  saveInstanceState(
    id: string,
    state: RoutineInstanceState,
    now: number,
  ): Promise<void>;
  closeInstance?(
    instance: RoutineInstance,
    nextInstance: RoutineInstance | null,
  ): Promise<void>;
  onReconciled?(info: { at: number; today: string }): void;
}

async function reconcileDay(
  day: string,
  now: number,
  deps: ReconcileDeps,
): Promise<void> {
  const instances = await deps.listInstances(day);
  for (const instance of instances) {
    const pendingRequired = await deps.countRequiredPending(instance.id);
    const next = persistedStateFor({
      now,
      plannedStart: instance.plannedStart,
      plannedEnd: instance.plannedEnd,
      pendingRequired,
      persisted: instance.state,
    });
    if (next !== instance.state) {
      if (
        next === 'closed_pending' &&
        (instance.state === 'waiting' || instance.state === 'running')
      ) {
        await deps.closeInstance?.(
          instance,
          pickNextRoutine(instances, instance),
        );
      }
      await deps.saveInstanceState(instance.id, next, now);
    }
  }
}

export async function reconcile(
  now: number,
  deps: ReconcileDeps,
): Promise<void> {
  const today = toLocalDate(now);
  const last = await deps.getLastReconciledDate();
  const from = last && compareLocalDates(last, today) < 0 ? last : today;

  // Catch-up covers days the app was offline. End-of-routine carry/missed is Phase 2.
  for (const day of eachLocalDate(from, today)) {
    await deps.materialize(day);
    await reconcileDay(day, now, deps);
  }

  await deps.setLastReconciledDate(today);
  deps.onReconciled?.({ at: now, today });
}
