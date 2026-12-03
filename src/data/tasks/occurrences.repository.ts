import type {
  OccurrenceStatus,
  TaskOccurrence,
} from '../../domain/routine/types';
import type { SqlExecutor } from '../sqlite/driver';
import { integerValue } from '../sqlite/values';
import {
  createOccurrenceExtras,
  type OccurrenceExtrasRepository,
} from './occurrences.extras';
import {
  occurrenceValues,
  rowToOccurrenceWithTask,
  type TaskOccurrenceWithTask,
} from './occurrences.mappers';

const COLUMNS =
  'id, task_id, routine_instance_id, scheduled_date, origin_date, kind, scheduled_at, status, completed_at, carried_from_id, transferred_to_id, transferred_from_id, notes, created_at, updated_at';

export interface OccurrencesRepository extends OccurrenceExtrasRepository {
  insertOccurrence(occurrence: TaskOccurrence): Promise<void>;
  listByInstance(instanceId: string): Promise<TaskOccurrenceWithTask[]>;
  countRequiredPending(instanceId: string): Promise<number>;
  countRequiredTotal(instanceId: string): Promise<number>;
  updateStatus(
    id: string,
    status: OccurrenceStatus,
    now: number,
  ): Promise<void>;
}

async function count(
  db: SqlExecutor,
  sql: string,
  id: string,
): Promise<number> {
  const result = await db.execute(sql, [id]);
  const row = result.rows[0];
  return row ? integerValue(row, 'count') : 0;
}

const PENDING_SQL = `SELECT COUNT(*) AS count FROM task_occurrences o
  JOIN tasks t ON t.id = o.task_id
  WHERE o.routine_instance_id = ? AND t.is_required = 1
    AND t.deleted_at IS NULL AND o.status = 'pending';`;

const TOTAL_SQL = `SELECT COUNT(*) AS count FROM task_occurrences o
  JOIN tasks t ON t.id = o.task_id
  WHERE o.routine_instance_id = ? AND t.is_required = 1
    AND t.deleted_at IS NULL;`;

export function createOccurrencesRepository(
  db: SqlExecutor,
): OccurrencesRepository {
  return {
    ...createOccurrenceExtras(db),

    async insertOccurrence(occurrence: TaskOccurrence): Promise<void> {
      await db.execute(
        `INSERT OR IGNORE INTO task_occurrences (${COLUMNS})
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        occurrenceValues(occurrence),
      );
    },

    async listByInstance(
      instanceId: string,
    ): Promise<TaskOccurrenceWithTask[]> {
      const result = await db.execute(
        `SELECT o.*, t.title AS task_title, t.is_required AS task_is_required
         FROM task_occurrences o
         JOIN tasks t ON t.id = o.task_id
         WHERE o.routine_instance_id = ?
         ORDER BY t.position, o.created_at;`,
        [instanceId],
      );
      return result.rows.map(rowToOccurrenceWithTask);
    },

    countRequiredPending: (instanceId: string): Promise<number> =>
      count(db, PENDING_SQL, instanceId),

    countRequiredTotal: (instanceId: string): Promise<number> =>
      count(db, TOTAL_SQL, instanceId),

    async updateStatus(
      id: string,
      status: OccurrenceStatus,
      now: number,
    ): Promise<void> {
      await db.execute(
        `UPDATE task_occurrences SET status = ?,
           completed_at = CASE WHEN ? = 'done' THEN ? ELSE NULL END,
           updated_at = ?
         WHERE id = ?;`,
        [status, status, now, now, id],
      );
    },
  };
}
