import { useCallback, useEffect, useState } from 'react';
import type { DataLayer } from '../../../data/data-layer';
import type { Routine, Task } from '../../../domain/routine/types';
import { messageOf } from '../lib/message';
import { buildDuplicate, nextPosition } from '../lib/task-crud';
import { notificationService } from '../../notifications/service';

export interface TaskListState {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  remove: (task: Task) => Promise<void>;
  duplicate: (task: Task) => Promise<void>;
  reorder: (ordered: Task[]) => Promise<void>;
}

export function useTaskList(
  routine: Routine,
  layer: DataLayer | null,
  onChanged?: () => void,
): TaskListState {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!layer) {
      setTasks([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setTasks(await layer.repositories.tasks.listTasksByRoutine(routine.id));
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setLoading(false);
    }
  }, [layer, routine.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const run = useCallback(
    async (operation: () => Promise<void>) => {
      if (!layer) return;
      try {
        await operation();
        await notificationService.syncTaskReminders(layer);
        await load();
        onChanged?.();
      } catch (err) {
        setError(messageOf(err));
      }
    },
    [layer, load, onChanged],
  );

  const remove = useCallback(
    (task: Task) =>
      run(async () => {
        if (!layer) return;
        await layer.repositories.tasks.deleteTask(task.id, layer.clock.now());
      }),
    [run, layer],
  );

  const duplicate = useCallback(
    (task: Task) =>
      run(async () => {
        if (!layer) return;
        const copy = buildDuplicate(task, layer, nextPosition(tasks));
        await layer.repositories.tasks.insertTask(copy);
      }),
    [run, layer, tasks],
  );
  const reorder = useCallback(
    (ordered: Task[]) =>
      run(async () => {
        if (!layer) return;
        const now = layer.clock.now();
        const positioned = ordered.map((task, index) => ({
          ...task,
          position: index * 10,
          updatedAt: now,
        }));
        await layer.repositories.tasks.updateTaskPositions(positioned);
      }),
    [run, layer],
  );

  return { tasks, loading, error, reload: load, remove, duplicate, reorder };
}
