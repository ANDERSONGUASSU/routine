import type { TaskOccurrence } from '../../domain/routine/types';
import type { SqlExecutor } from '../sqlite/driver';
import { integerValue } from '../sqlite/values';
import {
  rowToOccurrence,
  rowToOccurrenceWithTask,
  type TaskOccurrenceWithTask,
} from './occurrences.mappers';

export interface OccurrenceExtrasRepository {
  getById(id: string): Promise<TaskOccurrence | null>;
  listPendingByInstance(instanceId: string): Promise<TaskOccurrenceWithTask[]>;
  moveToInstance(
    id: string,
    instanceId: string | null,
    now: number,
  ): Promise<void>;
  setScheduledDate(
    id: string,
    scheduledDate: string,
    now: number,
  ): Promise<void>;
  countPendingCarryByTask(taskId: string): Promise<number>;
}

const GET_BY_ID_SQL = 'SELECT * FROM task_occurrences WHERE id = ? LIMIT 1;';

const PENDING_BY_INSTANCE_SQL = `SELECT o.*, t.title AS task_title,
    t.is_required AS task_is_required
  FROM task_occurrences o
  JOIN tasks t ON t.id = o.task_id
  WHERE o.routine_instance_id = ? AND o.status = 'pending'
  ORDER BY t.position, o.created_at;`;

const PENDING_CARRY_SQL = `SELECT COUNT(*) AS count FROM task_occurrences
  WHERE task_id = ? AND kind = 'carry' AND status = 'pending';`;

async function count(db: SqlExecutor, taskId: string): Promise<number> {
  const result = await db.execute(PENDING_CARRY_SQL, [taskId]);
  const row = result.rows[0];
  return row ? integerValue(row, 'count') : 0;
}

export function createOccurrenceExtras(
  db: SqlExecutor,
): OccurrenceExtrasRepository {
  return {
    async getById(id: string): Promise<TaskOccurrence | null> {
      const result = await db.execute(GET_BY_ID_SQL, [id]);
      const row = result.rows[0];
      return row ? rowToOccurrence(row) : null;
    },

    async listPendingByInstance(
      instanceId: string,
    ): Promise<TaskOccurrenceWithTask[]> {
      const result = await db.execute(PENDING_BY_INSTANCE_SQL, [instanceId]);
      return result.rows.map(rowToOccurrenceWithTask);
    },

    async moveToInstance(
      id: string,
      instanceId: string | null,
      now: number,
    ): Promise<void> {
      await db.execute(
        `UPDATE task_occurrences SET routine_instance_id = ?, updated_at = ?
         WHERE id = ?;`,
        [instanceId, now, id],
      );
    },

    async setScheduledDate(
      id: string,
      scheduledDate: string,
      now: number,
    ): Promise<void> {
      await db.execute(
        `UPDATE task_occurrences SET scheduled_date = ?, updated_at = ?
         WHERE id = ?;`,
        [scheduledDate, now, id],
      );
    },

    countPendingCarryByTask: (taskId: string): Promise<number> =>
      count(db, taskId),
  };
}
