import type { Task } from '../../domain/routine/types';
import type { SqlExecutor } from '../sqlite/driver';
import { rowToTask, taskUpdateValues, taskValues } from './tasks.mappers';

const COLUMNS =
  'id, routine_id, list_id, title, description, priority, category, color, icon, estimated_min, is_required, carry_over_policy, rrule, dtstart, due_time_min, reminder_offsets, position, created_at, updated_at, deleted_at, archived_at';

const ACTIVE_FILTER = 'deleted_at IS NULL AND archived_at IS NULL';

export interface TasksRepository {
  listTasksByRoutine(routineId: string): Promise<Task[]>;
  listAllTasks(): Promise<Task[]>;
  getTask(id: string): Promise<Task | null>;
  insertTask(task: Task): Promise<void>;
  updateTask(task: Task): Promise<void>;
  updateTaskPositions(tasks: Task[]): Promise<void>;
  deleteTask(id: string, now: number): Promise<void>;
}

export function createTasksRepository(db: SqlExecutor): TasksRepository {
  return {
    async listTasksByRoutine(routineId: string): Promise<Task[]> {
      const result = await db.execute(
        `SELECT ${COLUMNS} FROM tasks
         WHERE routine_id = ? AND ${ACTIVE_FILTER}
         ORDER BY position, created_at;`,
        [routineId],
      );
      return result.rows.map(rowToTask);
    },

    async listAllTasks(): Promise<Task[]> {
      const result = await db.execute(
        `SELECT ${COLUMNS} FROM tasks WHERE ${ACTIVE_FILTER}
         ORDER BY position, created_at;`,
      );
      return result.rows.map(rowToTask);
    },

    async getTask(id: string): Promise<Task | null> {
      const result = await db.execute(
        `SELECT ${COLUMNS} FROM tasks
         WHERE id = ? AND ${ACTIVE_FILTER} LIMIT 1;`,
        [id],
      );
      const row = result.rows[0];
      return row ? rowToTask(row) : null;
    },

    async insertTask(task: Task): Promise<void> {
      const placeholders = new Array(COLUMNS.split(',').length)
        .fill('?')
        .join(', ');
      await db.execute(
        `INSERT INTO tasks (${COLUMNS}) VALUES (${placeholders});`,
        taskValues(task),
      );
    },

    async updateTask(task: Task): Promise<void> {
      await db.execute(
        `UPDATE tasks SET routine_id = ?, list_id = ?, title = ?,
           description = ?, priority = ?, category = ?, color = ?, icon = ?,
           estimated_min = ?, is_required = ?, carry_over_policy = ?, rrule = ?,
           dtstart = ?, due_time_min = ?, reminder_offsets = ?, position = ?,
           updated_at = ?, deleted_at = ?, archived_at = ?
         WHERE id = ?;`,
        taskUpdateValues(task),
      );
    },

    async updateTaskPositions(tasks: Task[]): Promise<void> {
      for (const task of tasks) {
        await db.execute(
          'UPDATE tasks SET position = ?, updated_at = ? WHERE id = ?;',
          [task.position, task.updatedAt, task.id],
        );
      }
    },

    async deleteTask(id: string, now: number): Promise<void> {
      await db.execute(
        `UPDATE tasks SET deleted_at = ?, updated_at = ? WHERE id = ?;`,
        [now, now, id],
      );
    },
  };
}
