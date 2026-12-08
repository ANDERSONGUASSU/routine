import { createRepositories } from '../../src/data/composition';
import { runMigrations } from '../../src/data/sqlite/migrate';
import { createSqliteTestDriver } from '../support/sqlite-test-driver';
import { makeInstance, makeRoutine } from '../support/fixtures';

async function setup() {
  const driver = createSqliteTestDriver();
  await runMigrations(driver);
  const repos = createRepositories(driver);
  await repos.routines.insertRoutine(makeRoutine());
  await driver.execute(
    `INSERT INTO routines (id,name,start_min,end_min,enabled,color,icon,position,block_policy,created_at,updated_at,deleted_at)
     VALUES ('routine-2','Night',900,960,1,NULL,NULL,1,'inherit',1700000000000,1700000000000,NULL);`,
  );
  return { driver, instances: repos.instances };
}

describe('instances repository range', () => {
  it('deve listar apenas instancias que intersectam o intervalo', async () => {
    const { driver, instances } = await setup();
    await instances.upsertInstance(
      makeInstance({ id: 'i1', plannedStart: 1_000, plannedEnd: 2_000 }),
    );
    await instances.upsertInstance(
      makeInstance({
        id: 'i2',
        routineId: 'routine-2',
        plannedStart: 3_000,
        plannedEnd: 4_000,
      }),
    );

    expect(
      (await instances.listInstancesInRange(1_500, 1_600)).map(r => r.id),
    ).toEqual(['i1']);
    expect(
      (await instances.listInstancesInRange(1_500, 3_500)).map(r => r.id),
    ).toEqual(['i1', 'i2']);
    expect(await instances.listInstancesInRange(2_000, 3_000)).toEqual([]);
    await driver.close();
  });
});
