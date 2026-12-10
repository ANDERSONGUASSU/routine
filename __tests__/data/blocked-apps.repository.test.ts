import { createRepositories } from '../../src/data/composition';
import { runMigrations } from '../../src/data/sqlite/migrate';
import { createSqliteTestDriver } from '../support/sqlite-test-driver';
import { makeBlockedApp } from '../support/fixtures';

async function setup() {
  const driver = createSqliteTestDriver();
  await runMigrations(driver);
  const repos = createRepositories(driver);
  return { driver, repos };
}

describe('blocked apps repository', () => {
  it('deve inserir e listar quando upsertBlockedApp chamado', async () => {
    const { driver, repos } = await setup();
    const app = makeBlockedApp({ packageName: 'com.a.app', label: 'A' });
    await repos.blockedApps.upsertBlockedApp(app);
    await expect(repos.blockedApps.listBlockedApps()).resolves.toEqual([app]);
    await driver.close();
  });

  it('deve preservar created_at e atualizar campos quando upsert de pacote existente', async () => {
    const { driver, repos } = await setup();
    await repos.blockedApps.upsertBlockedApp(
      makeBlockedApp({
        packageName: 'com.a.app',
        label: 'Antigo',
        enabled: true,
        scope: 'all',
        createdAt: 100,
      }),
    );
    await repos.blockedApps.upsertBlockedApp(
      makeBlockedApp({
        packageName: 'com.a.app',
        label: 'Novo',
        enabled: false,
        scope: 'routines',
        createdAt: 999,
      }),
    );
    await expect(repos.blockedApps.listBlockedApps()).resolves.toEqual([
      makeBlockedApp({
        packageName: 'com.a.app',
        label: 'Novo',
        enabled: false,
        scope: 'routines',
        createdAt: 100,
      }),
    ]);
    await driver.close();
  });

  it('deve remover quando removeBlockedApp chamado e ignorar inexistente', async () => {
    const { driver, repos } = await setup();
    await repos.blockedApps.upsertBlockedApp(
      makeBlockedApp({ packageName: 'com.a.app', label: 'A' }),
    );
    await repos.blockedApps.upsertBlockedApp(
      makeBlockedApp({ packageName: 'com.b.app', label: 'B' }),
    );
    await repos.blockedApps.removeBlockedApp('com.a.app');
    await repos.blockedApps.removeBlockedApp('com.missing.app');
    const rows = await repos.blockedApps.listBlockedApps();
    expect(rows.map(app => app.packageName)).toEqual(['com.b.app']);
    await driver.close();
  });
});
