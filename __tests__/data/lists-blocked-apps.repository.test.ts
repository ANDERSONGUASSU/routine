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

  it('deve atualizar, reordenar e excluir uma lista', async () => {
    const { driver, repos } = await setup();
    const first = makeList({ id: 'list-1', name: 'Inbox' });
    const second = makeList({ id: 'list-2', name: 'Casa', position: 10 });
    await repos.lists.insertList(first);
    await repos.lists.insertList(second);
    await repos.lists.updateList({
      ...first,
      name: 'Atualizada',
      position: 20,
    });
    await repos.lists.deleteList(second.id, 200);
    const lists = await repos.lists.listLists();
    expect(lists.map(list => list.name)).toEqual(['Atualizada']);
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
