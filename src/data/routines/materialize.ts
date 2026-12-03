import type { Clock } from '../../core/clock';
import type { IdGenerator } from '../../core/ids';
import type { OccurrencesRepository } from '../tasks/occurrences.repository';
import type { TasksRepository } from '../tasks/tasks.repository';
import type { InstancesRepository } from './instances.repository';
import type { RoutinesRepository } from './routines.repository';
import { buildInstance, buildOccurrence, isDue } from './materialize-builders';

export interface MaterializerDeps {
  routines: Pick<RoutinesRepository, 'listRoutines'>;
  tasks: Pick<TasksRepository, 'listAllTasks'>;
  instances: Pick<
    InstancesRepository,
    'listInstancesByDate' | 'upsertInstance'
  >;
  occurrences: Pick<OccurrencesRepository, 'insertOccurrence'>;
  clock: Clock;
  ids: IdGenerator;
}

export interface Materializer {
  materializeDay(day: string): Promise<void>;
}

export function createMaterializer(deps: MaterializerDeps): Materializer {
  return {
    async materializeDay(day: string): Promise<void> {
      const now = deps.clock.now();
      const existing = await deps.instances.listInstancesByDate(day);
      const byRoutine = new Map(existing.map(item => [item.routineId, item]));
      const routines = (await deps.routines.listRoutines()).filter(
        r => r.enabled,
      );

      for (const routine of routines) {
        if (!byRoutine.has(routine.id)) {
          const instance = buildInstance(routine, day, now, deps.ids);
          await deps.instances.upsertInstance(instance);
          byRoutine.set(routine.id, instance);
        }
      }

      for (const task of await deps.tasks.listAllTasks()) {
        const instanceId = task.routineId
          ? byRoutine.get(task.routineId)?.id ?? null
          : null;
        if (task.routineId !== null && instanceId === null) {
          continue;
        }
        if (isDue(task, day)) {
          const occurrence = buildOccurrence(
            task,
            day,
            instanceId,
            now,
            deps.ids,
          );
          await deps.occurrences.insertOccurrence(occurrence);
        }
      }
    },
  };
}
