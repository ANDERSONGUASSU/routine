import { createRepositories } from '../../src/data/composition';
import { runMigrations } from '../../src/data/sqlite/migrate';
import { createSqliteTestDriver } from '../support/sqlite-test-driver';
import { makeInstance, makeRoutine, NOW, TODAY } from '../support/fixtures';

async function setup() {
  const driver = createSqliteTestDriver();
  await runMigrations(driver);
  const repos = createRepositories(driver);
  await repos.routines.insertRoutine(makeRoutine());
  return { driver, instances: repos.instances };
}

describe('instances repository', () => {
  it('deve inserir e obter instancia quando upsert inicial', async () => {
    const { driver, instances } = await setup();
    const instance = makeInstance();
    await instances.upsertInstance(instance);
    expect(await instances.getInstance(instance.id)).toEqual(instance);
    await driver.close();
  });

  it('deve atualizar sem duplicar quando upsert conflita em routine_id e local_date', async () => {
    const { driver, instances } = await setup();
    await instances.upsertInstance(makeInstance());
    await instances.upsertInstance(
      makeInstance({
        id: 'instance-2',
        state: 'running',
        plannedEnd: 600,
        updatedAt: NOW + 1,
      }),
    );
    const rows = await instances.listInstancesByDate(TODAY);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      id: 'instance-1',
      state: 'running',
      plannedEnd: 600,
    });
    await driver.close();
  });

  it('deve listar por data ordenado por planned_start quando ha varias instancias', async () => {
    const { driver, instances } = await setup();
    await driver.execute(
      `INSERT INTO routines (id,name,start_min,end_min,enabled,color,icon,position,block_policy,created_at,updated_at,deleted_at)
       VALUES ('routine-2','Night',900,960,1,NULL,NULL,1,'inherit',1700000000000,1700000000000,NULL);`,
    );
    await instances.upsertInstance(
      makeInstance({
        id: 'i2',
        routineId: 'routine-2',
        plannedStart: 900,
        plannedEnd: 960,
      }),
    );
    await instances.upsertInstance(
      makeInstance({ id: 'i1', plannedStart: 480, plannedEnd: 540 }),
    );
    const rows = await instances.listInstancesByDate(TODAY);
    expect(rows.map(r => r.id)).toEqual(['i1', 'i2']);
    await driver.close();
  });

  it('deve atualizar estado quando updateInstanceState chamado', async () => {
    const { driver, instances } = await setup();
    await instances.upsertInstance(makeInstance());
    await instances.updateInstanceState('instance-1', 'completed', NOW + 5);
    expect(await instances.getInstance('instance-1')).toMatchObject({
      state: 'completed',
      updatedAt: NOW + 5,
    });
    await driver.close();
  });
});
