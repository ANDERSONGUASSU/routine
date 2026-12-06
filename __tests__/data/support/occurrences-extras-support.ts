import type { SqlRow } from '../../../src/data/sqlite/driver';
import { createRepositories } from '../../../src/data/composition';
import { runMigrations } from '../../../src/data/sqlite/migrate';
import { createSqliteTestDriver } from '../../support/sqlite-test-driver';
import { makeInstance, makeRoutine, makeTask } from '../../support/fixtures';

export async function setupExtras() {
  const driver = createSqliteTestDriver();
  await runMigrations(driver);
  const repos = createRepositories(driver);
  await repos.routines.insertRoutine(makeRoutine());
  await repos.tasks.insertTask(makeTask());
  await repos.instances.upsertInstance(makeInstance());
  await repos.instances.upsertInstance(
    makeInstance({ id: 'instance-2', localDate: '2026-05-21' }),
  );
  return { driver, repos };
}

export async function rowById(
  driver: ReturnType<typeof createSqliteTestDriver>,
  id: string,
): Promise<SqlRow | undefined> {
  const result = await driver.execute(
    'SELECT * FROM task_occurrences WHERE id = ?;',
    [id],
  );
  return result.rows[0];
}
