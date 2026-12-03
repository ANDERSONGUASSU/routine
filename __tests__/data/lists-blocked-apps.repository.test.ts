import { createRepositories } from '../../src/data/composition';
import { runMigrations } from '../../src/data/sqlite/migrate';
import { createSqliteTestDriver } from '../support/sqlite-test-driver';
import { makeBlockedApp, makeList } from '../support/fixtures';

async function setup() {
  const driver = createSqliteTestDriver();
  await runMigrations(driver);
  const repos = createRepositories(driver);
  return { driver, repos };
}

describe('lists repository', () => {
  it('deve gravar e listar listas quando insertList chamado', async () => {
    const { driver, repos } = await setup();
    const list = makeList({ id: 'list-1', name: 'Inbox' });
    await repos.lists.insertList(list);
    expect(await repos.lists.listLists()).toEqual([list]);
    await driver.close();
  });
});

describe('blocked apps repository', () => {
  it('deve substituir e listar apps bloqueados quando replaceBlockedApps chamado', async () => {
    const { driver, repos } = await setup();
    const apps = [
      makeBlockedApp({ packageName: 'com.b.app', label: 'B' }),
      makeBlockedApp({ packageName: 'com.a.app', label: 'A' }),
    ];
    await repos.blockedApps.replaceBlockedApps(apps);
    const rows = await repos.blockedApps.listBlockedApps();
    expect(rows.map(a => a.packageName)).toEqual(['com.a.app', 'com.b.app']);
    await driver.close();
  });
});
