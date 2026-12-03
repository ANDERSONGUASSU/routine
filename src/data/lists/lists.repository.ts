import type { TaskList } from '../../domain/routine/types';
import type { SqlExecutor } from '../sqlite/driver';
import { listValues, rowToList } from './lists.mappers';

const COLUMNS =
  'id, name, color, icon, position, created_at, updated_at, deleted_at';

export interface ListsRepository {
  listLists(): Promise<TaskList[]>;
  insertList(list: TaskList): Promise<void>;
}

export function createListsRepository(db: SqlExecutor): ListsRepository {
  return {
    async listLists(): Promise<TaskList[]> {
      const result = await db.execute(
        `SELECT ${COLUMNS} FROM task_lists
         WHERE deleted_at IS NULL ORDER BY position, created_at;`,
      );
      return result.rows.map(rowToList);
    },

    async insertList(list: TaskList): Promise<void> {
      await db.execute(
        `INSERT INTO task_lists (${COLUMNS})
         VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
        listValues(list),
      );
    },
  };
}
