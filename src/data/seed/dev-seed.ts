import type { Clock } from '../../core/clock';
import { toLocalDate } from '../../core/dates';
import type { IdGenerator } from '../../core/ids';
import type { Repositories } from '../composition';
import type { Materializer } from '../routines/materialize';
import { buildSeedRoutines } from './seed-data';
import { buildSeedTasks } from './seed-tasks';

export interface SeedDeps {
  repositories: Repositories;
  materializer: Materializer;
  clock: Clock;
  ids: IdGenerator;
}

// Development-only data so the dashboard has something real to render.
export async function seedDevData(deps: SeedDeps): Promise<boolean> {
  const existing = await deps.repositories.routines.listRoutines();
  if (existing.length > 0) {
    return false;
  }

  const now = deps.clock.now();
  const day = toLocalDate(now);
  const routines = buildSeedRoutines(now, deps.ids);

  for (const routine of routines) {
    await deps.repositories.routines.insertRoutine(routine);
  }
  for (const task of buildSeedTasks(routines, day, now, deps.ids)) {
    await deps.repositories.tasks.insertTask(task);
  }

  await deps.materializer.materializeDay(day);
  return true;
}
