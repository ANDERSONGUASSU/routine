import type { TaskItem } from '../../domain/routine/types';
import type { SqlExecutor, SqlRow } from '../sqlite/driver';

export interface TaskItemsRepository {
  listTaskItems(taskId: string): Promise<TaskItem[]>;
  insertTaskItem(item: TaskItem): Promise<void>;
  updateTaskItem(item: TaskItem): Promise<void>;
  deleteTaskItem(id: string): Promise<void>;
  replaceTaskItems(taskId: string, items: TaskItem[]): Promise<void>;
}

function rowToItem(row: SqlRow): TaskItem {
  return {
    id: String(row.id),
    taskId: String(row.task_id),
    title: String(row.title),
    done: Number(row.done) === 1,
    position: Number(row.position),
    createdAt: Number(row.created_at),
    updatedAt: Number(row.updated_at),
  };
}

export function createTaskItemsRepository(
  db: SqlExecutor,
): TaskItemsRepository {
  return {
    async listTaskItems(taskId: string): Promise<TaskItem[]> {
      const result = await db.execute(
        `SELECT id, task_id, title, done, position, created_at, updated_at
         FROM task_items WHERE task_id = ? ORDER BY position, created_at;`,
        [taskId],
      );
      return result.rows.map(rowToItem);
    },
    async insertTaskItem(item: TaskItem): Promise<void> {
      await db.execute(
        `INSERT INTO task_items
         (id, task_id, title, done, position, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?);`,
        [
          item.id,
          item.taskId,
          item.title,
          item.done ? 1 : 0,
          item.position,
          item.createdAt,
          item.updatedAt,
        ],
      );
    },
    async updateTaskItem(item: TaskItem): Promise<void> {
      await db.execute(
        `UPDATE task_items SET title = ?, done = ?, position = ?, updated_at = ?
         WHERE id = ?;`,
        [item.title, item.done ? 1 : 0, item.position, item.updatedAt, item.id],
      );
    },
    async deleteTaskItem(id: string): Promise<void> {
      await db.execute('DELETE FROM task_items WHERE id = ?;', [id]);
    },
    async replaceTaskItems(taskId: string, items: TaskItem[]): Promise<void> {
      await db.execute('DELETE FROM task_items WHERE task_id = ?;', [taskId]);
      for (const item of items) {
        await db.execute(
          `INSERT INTO task_items
           (id, task_id, title, done, position, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?);`,
          [
            item.id,
            item.taskId,
            item.title,
            item.done ? 1 : 0,
            item.position,
            item.createdAt,
            item.updatedAt,
          ],
        );
      }
    },
  };
}
