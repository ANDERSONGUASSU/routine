import type { Clock } from '../core/clock';
import type { IdGenerator } from '../core/ids';
import { createRepositories, type Repositories } from './composition';
import { createMaterializer, type Materializer } from './routines/materialize';
import { seedDevData } from './seed/dev-seed';
import type { SqliteDriver } from './sqlite/driver';
import { runMigrations } from './sqlite/migrate';

export interface DataLayer {
  driver: SqliteDriver;
  repositories: Repositories;
  materializer: Materializer;
  clock: Clock;
  migrate(): Promise<number>;
  seedDev(): Promise<boolean>;
  close(): Promise<void>;
}

export interface DataLayerDeps {
  driver: SqliteDriver;
  clock: Clock;
  ids: IdGenerator;
}

export function createDataLayer(deps: DataLayerDeps): DataLayer {
  const { driver, clock, ids } = deps;
  const repositories = createRepositories(driver);
  const materializer = createMaterializer({
    routines: repositories.routines,
    tasks: repositories.tasks,
    instances: repositories.instances,
    occurrences: repositories.occurrences,
    clock,
    ids,
  });

  return {
    driver,
    repositories,
    materializer,
    clock,
    migrate: () => runMigrations(driver),
    seedDev: () => seedDevData({ repositories, materializer, clock, ids }),
    close: () => driver.close(),
  };
}
