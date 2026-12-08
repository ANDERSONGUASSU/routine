import { runMigrations } from '../../src/data/sqlite/migrate';
import { createSqliteTestDriver } from '../support/sqlite-test-driver';

describe('runMigrations', () => {
  it('deve migrar de 0 ate a ultima versao quando banco vazio', async () => {
    const driver = createSqliteTestDriver();
    const version = await runMigrations(driver);
    const result = await driver.execute('PRAGMA user_version;');
    expect(version).toBe(5);
    expect(result.rows[0]?.user_version).toBe(5);
    await driver.close();
  });

  it('deve ser idempotente quando executada pela segunda vez', async () => {
    const driver = createSqliteTestDriver();
    const first = await runMigrations(driver);
    const second = await runMigrations(driver);
    expect(second).toBe(first);
    expect(second).toBe(5);
    await driver.close();
  });

  it('deve manter user_version quando ja migrado', async () => {
    const driver = createSqliteTestDriver();
    await runMigrations(driver);
    await runMigrations(driver);
    const result = await driver.execute('PRAGMA user_version;');
    expect(result.rows[0]?.user_version).toBe(5);
    await driver.close();
  });
});
