import { createRepositories } from '../../src/data/composition';
import { runMigrations } from '../../src/data/sqlite/migrate';
import { createSqliteTestDriver } from '../support/sqlite-test-driver';

async function setup() {
  const driver = createSqliteTestDriver();
  await runMigrations(driver);
  return { driver, exceptions: createRepositories(driver).blockingExceptions };
}

describe('blocking exceptions repository', () => {
  it('deve listar vazio quando nao ha excecoes', async () => {
    const { driver, exceptions } = await setup();
    expect(await exceptions.listExceptionPackages()).toEqual([]);
    await driver.close();
  });

  it('deve inserir sem duplicar e listar ordenado por pacote', async () => {
    const { driver, exceptions } = await setup();
    await exceptions.upsertException('com.z.app', 2);
    await exceptions.upsertException('com.a.app', 1);
    await exceptions.upsertException('com.a.app', 3);
    expect(await exceptions.listExceptionPackages()).toEqual([
      'com.a.app',
      'com.z.app',
    ]);
    await driver.close();
  });

  it('deve remover excecao quando solicitado', async () => {
    const { driver, exceptions } = await setup();
    await exceptions.upsertException('com.a.app', 1);
    await exceptions.deleteException('com.a.app');
    expect(await exceptions.listExceptionPackages()).toEqual([]);
    await driver.close();
  });
});
