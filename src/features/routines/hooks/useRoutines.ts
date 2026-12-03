import { useCallback, useEffect, useState } from 'react';
import type { DataLayer } from '../../../data/data-layer';
import type { Routine } from '../../../domain/routine/types';
import { messageOf } from '../lib/message';
import {
  useRoutineMutations,
  type RoutineMutations,
} from './useRoutineMutations';

interface UseRoutinesResult extends RoutineMutations {
  routines: Routine[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

export function useRoutines(
  layer: DataLayer | null,
  onChanged?: () => void,
): UseRoutinesResult {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!layer) {
      setRoutines([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await layer.repositories.routines.listRoutines();
      setRoutines(data);
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setLoading(false);
    }
  }, [layer]);

  useEffect(() => {
    void load();
  }, [load]);

  const mutations = useRoutineMutations(
    layer,
    routines,
    setRoutines,
    setError,
    load,
    onChanged,
  );

  return { routines, loading, error, reload: load, ...mutations };
}
