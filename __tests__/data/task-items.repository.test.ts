import { createRepositories } from '../../src/data/composition';
import { runMigrations } from '../../src/data/sqlite/migrate';
import { createSqliteTestDriver } from '../support/sqlite-test-driver';
import { makeRoutine, makeTask } from '../support/fixtures';

describe('task items repository', () => {
  it('deve substituir e listar subtarefas', async () => {
    const driver = createSqliteTestDriver();
    await runMigrations(driver);
    const repos = createRepositories(driver);
    await repos.routines.insertRoutine(makeRoutine());
    await repos.tasks.insertTask(makeTask());
    const items = [
      {
        id: 'item-1',
        taskId: 'task-1',
        title: 'Primeiro',
        done: false,
        position: 0,
        createdAt: 100,
        updatedAt: 100,
      },
      {
        id: 'item-2',
        taskId: 'task-1',
        title: 'Segundo',
        done: true,
        position: 10,
        createdAt: 100,
        updatedAt: 100,
      },
    ];
    await repos.taskItems.replaceTaskItems('task-1', items);
    expect(await repos.taskItems.listTaskItems('task-1')).toEqual(items);
    const first = items[0];
    if (!first) throw new Error('Subtarefa de teste ausente.');
    await repos.taskItems.updateTaskItem({ ...first, done: true });
    const updated = await repos.taskItems.listTaskItems('task-1');
    expect(updated[0]?.done).toBe(true);
    await repos.taskItems.deleteTaskItem('item-2');
    expect(await repos.taskItems.listTaskItems('task-1')).toHaveLength(1);
    await driver.close();
  });
});
