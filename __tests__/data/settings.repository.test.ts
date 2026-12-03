import { createRepositories } from '../../src/data/composition';
import { runMigrations } from '../../src/data/sqlite/migrate';
import { createSqliteTestDriver } from '../support/sqlite-test-driver';
import { NOW } from '../support/fixtures';

async function setup() {
  const driver = createSqliteTestDriver();
  await runMigrations(driver);
  const { settings } = createRepositories(driver);
  return { driver, settings };
}

describe('settings repository', () => {
  it('deve retornar fallback quando chave nao existe', async () => {
    const { driver, settings } = await setup();
    expect(await settings.get('missing', 'default')).toBe('default');
    expect(await settings.get('missing')).toBeNull();
    await driver.close();
  });

  it('deve gravar e ler valor quando set chamado', async () => {
    const { driver, settings } = await setup();
    await settings.set('theme', 'dark', NOW);
    expect(await settings.get('theme')).toBe('dark');
    await driver.close();
  });

  it('deve sobrescrever valor quando mesma chave gravada novamente', async () => {
    const { driver, settings } = await setup();
    await settings.set('theme', 'dark', NOW);
    await settings.set('theme', 'light', NOW + 1);
    expect(await settings.get('theme')).toBe('light');
    await driver.close();
  });
});
