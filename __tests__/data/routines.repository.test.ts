import { createRepositories } from '../../src/data/composition';
import { runMigrations } from '../../src/data/sqlite/migrate';
import { createSqliteTestDriver } from '../support/sqlite-test-driver';
import { makeRoutine, NOW } from '../support/fixtures';

async function setup() {
  const driver = createSqliteTestDriver();
  await runMigrations(driver);
  const { routines } = createRepositories(driver);
  return { driver, routines };
}

describe('routines repository', () => {
  it('deve inserir e listar rotinas quando criadas', async () => {
    const { driver, routines } = await setup();
    await routines.insertRoutine(
      makeRoutine({ id: 'r2', position: 1, name: 'Night' }),
    );
    await routines.insertRoutine(
      makeRoutine({ id: 'r1', position: 0, name: 'Morning' }),
    );
    const rows = await routines.listRoutines();
    expect(rows.map(r => r.id)).toEqual(['r1', 'r2']);
    await driver.close();
  });

  it('deve obter rotina por id quando existente', async () => {
    const { driver, routines } = await setup();
    const routine = makeRoutine();
    await routines.insertRoutine(routine);
    expect(await routines.getRoutine(routine.id)).toEqual(routine);
    expect(await routines.getRoutine('missing')).toBeNull();
    await driver.close();
  });

  it('deve atualizar rotina quando updateRoutine chamado', async () => {
    const { driver, routines } = await setup();
    await routines.insertRoutine(makeRoutine());
    await routines.updateRoutine(
      makeRoutine({ name: 'Updated', enabled: false, updatedAt: NOW + 10 }),
    );
    expect(await routines.getRoutine('routine-1')).toMatchObject({
      name: 'Updated',
      enabled: false,
      updatedAt: NOW + 10,
    });
    await driver.close();
  });
});
