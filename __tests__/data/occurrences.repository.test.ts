import { createRepositories } from '../../src/data/composition';
import { runMigrations } from '../../src/data/sqlite/migrate';
import { createSqliteTestDriver } from '../support/sqlite-test-driver';
import {
  makeInstance,
  makeOccurrence,
  makeRoutine,
  makeTask,
  NOW,
} from '../support/fixtures';

async function setup() {
  const driver = createSqliteTestDriver();
  await runMigrations(driver);
  const repos = createRepositories(driver);
  await repos.routines.insertRoutine(makeRoutine());
  await repos.instances.upsertInstance(makeInstance());
  return { driver, repos };
}

describe('occurrences repository', () => {
  it('deve contar total de required nao deletadas quando countRequiredTotal', async () => {
    const { driver, repos } = await setup();
    await repos.tasks.insertTask(makeTask({ id: 't1', isRequired: true }));
    await repos.tasks.insertTask(makeTask({ id: 't2', isRequired: false }));
    await repos.tasks.insertTask(
      makeTask({ id: 't3', isRequired: true, deletedAt: NOW }),
    );
    await repos.occurrences.insertOccurrence(
      makeOccurrence({ id: 'o1', taskId: 't1' }),
    );
    await repos.occurrences.insertOccurrence(
      makeOccurrence({ id: 'o2', taskId: 't2' }),
    );
    await repos.occurrences.insertOccurrence(
      makeOccurrence({ id: 'o3', taskId: 't3' }),
    );
    expect(await repos.occurrences.countRequiredTotal('instance-1')).toBe(1);
    await driver.close();
  });

  it('deve contar apenas pendentes required quando countRequiredPending', async () => {
    const { driver, repos } = await setup();
    await repos.tasks.insertTask(makeTask({ id: 't1', isRequired: true }));
    await repos.tasks.insertTask(makeTask({ id: 't2', isRequired: true }));
    await repos.tasks.insertTask(makeTask({ id: 't3', isRequired: false }));
    await repos.occurrences.insertOccurrence(
      makeOccurrence({ id: 'o1', taskId: 't1', status: 'pending' }),
    );
    await repos.occurrences.insertOccurrence(
      makeOccurrence({
        id: 'o2',
        taskId: 't2',
        status: 'done',
        completedAt: NOW,
      }),
    );
    await repos.occurrences.insertOccurrence(
      makeOccurrence({ id: 'o3', taskId: 't3', status: 'pending' }),
    );
    expect(await repos.occurrences.countRequiredPending('instance-1')).toBe(1);
    await driver.close();
  });
});
