import { useEffect, useState } from 'react';
import { toLocalDate } from '../../../core/dates';
import type { DataLayer } from '../../../data/data-layer';
import type { TaskOccurrenceWithTask } from '../../../data/tasks/occurrences.mappers';
import { completionRate } from '../../../domain/stats/completion';
import type { DashboardLoad, DashboardSnapshot } from '../dashboard.types';
import { messageOf, pickCurrent, pickNext } from './dashboard-selectors';

export function useDashboard(
  layer: DataLayer | null,
  revision: number,
): DashboardLoad {
  const [state, setState] = useState<DashboardLoad>({
    loading: true,
    error: null,
    data: null,
  });

  useEffect(() => {
    if (!layer) {
      return;
    }
    let cancelled = false;
    setState(previous => ({ ...previous, loading: true, error: null }));

    (async () => {
      try {
        const now = layer.clock.now();
        const today = toLocalDate(now);
        const [routines, instances] = await Promise.all([
          layer.repositories.routines.listRoutines(),
          layer.repositories.instances.listInstancesByDate(today),
        ]);
        const current = pickCurrent(instances, now);
        const next = pickNext(instances, now);
        const focus = current ?? next;

        let tasks: TaskOccurrenceWithTask[] = [];
        let totalRequired = 0;
        let pendingRequired = 0;
        if (focus) {
          tasks = await layer.repositories.occurrences.listByInstance(focus.id);
          totalRequired =
            await layer.repositories.occurrences.countRequiredTotal(focus.id);
          pendingRequired =
            await layer.repositories.occurrences.countRequiredPending(focus.id);
        }

        const data: DashboardSnapshot = {
          today: toLocalDate(now),
          now,
          routines,
          instances,
          current: focus,
          next,
          tasks,
          totalRequired,
          pendingRequired,
          rate: completionRate({ totalRequired, pendingRequired }),
        };
        if (!cancelled) {
          setState({ loading: false, error: null, data });
        }
      } catch (error) {
        if (!cancelled) {
          setState({ loading: false, error: messageOf(error), data: null });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [layer, revision]);

  return state;
}
