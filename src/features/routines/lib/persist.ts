import type { Dispatch, SetStateAction } from 'react';
import type { Routine } from '../../../domain/routine/types';
import { messageOf } from './message';

export interface OptimisticDeps {
  setRoutines: Dispatch<SetStateAction<Routine[]>>;
  setError: (message: string | null) => void;
  onChanged?: (() => void) | undefined;
}

export async function runOptimistic(
  deps: OptimisticDeps,
  apply: (current: Routine[]) => Routine[],
  rollback: Routine[],
  operation: () => Promise<void>,
): Promise<void> {
  deps.setRoutines(apply);
  try {
    await operation();
    deps.onChanged?.();
  } catch (err) {
    deps.setRoutines(() => rollback);
    deps.setError(messageOf(err));
  }
}
