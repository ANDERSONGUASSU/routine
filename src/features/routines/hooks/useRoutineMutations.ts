import { useCallback, type Dispatch, type SetStateAction } from 'react';
import type { DataLayer } from '../../../data/data-layer';
import type { Routine } from '../../../domain/routine/types';
import { runOptimistic } from '../lib/persist';
import { buildRoutine } from '../lib/routine-factory';
import type { CreateRoutineInput } from '../routines.types';
import { notificationService } from '../../notifications/service';

export interface RoutineMutations {
  toggleEnabled: (routine: Routine, enabled: boolean) => Promise<void>;
  saveWindow: (
    routine: Routine,
    startMin: number,
    endMin: number,
  ) => Promise<void>;
  createRoutine: (input: CreateRoutineInput) => Promise<void>;
  deleteRoutine: (routine: Routine) => Promise<void>;
}

export function useRoutineMutations(
  layer: DataLayer | null,
  routines: Routine[],
  setRoutines: Dispatch<SetStateAction<Routine[]>>,
  setError: (message: string | null) => void,
  reload: () => Promise<void>,
  onChanged?: () => void,
): RoutineMutations {
  const update = useCallback(
    async (updated: Routine, previous: Routine[]) => {
      if (!layer) return;
      await runOptimistic(
        { setRoutines, setError, onChanged },
        current => current.map(r => (r.id === updated.id ? updated : r)),
        previous,
        () => layer.repositories.routines.updateRoutine(updated),
      );
      await notificationService.syncTaskReminders(layer);
    },
    [layer, setRoutines, setError, onChanged],
  );

  const toggleEnabled = useCallback(
    async (routine: Routine, enabled: boolean) => {
      if (!layer) return;
      const updated = { ...routine, enabled, updatedAt: layer.clock.now() };
      await update(updated, routines);
    },
    [layer, update, routines],
  );

  const saveWindow = useCallback(
    async (routine: Routine, startMin: number, endMin: number) => {
      if (!layer) return;
      const updated = {
        ...routine,
        startMin,
        endMin,
        updatedAt: layer.clock.now(),
      };
      await update(updated, routines);
    },
    [layer, update, routines],
  );

  const createRoutine = useCallback(
    async (input: CreateRoutineInput): Promise<void> => {
      if (!layer) throw new Error('Banco de dados indisponível.');
      const routine = buildRoutine(layer, input, routines);
      await layer.repositories.routines.insertRoutine(routine);
      await notificationService.syncTaskReminders(layer);
      await reload();
      onChanged?.();
    },
    [layer, routines, reload, onChanged],
  );

  const deleteRoutine = useCallback(
    async (routine: Routine): Promise<void> => {
      if (!layer) return;
      await runOptimistic(
        { setRoutines, setError, onChanged },
        current => current.filter(r => r.id !== routine.id),
        routines,
        () =>
          layer.repositories.routines.deleteRoutine(
            routine.id,
            layer.clock.now(),
          ),
      );
      await notificationService.syncTaskReminders(layer);
    },
    [layer, routines, setRoutines, setError, onChanged],
  );

  return { toggleEnabled, saveWindow, createRoutine, deleteRoutine };
}
