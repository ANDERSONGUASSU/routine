import type {
  RoutineInstance,
  RoutineInstanceState,
} from '../../domain/routine/types';
import type { SqlExecutor } from '../sqlite/driver';
import { instanceValues, rowToInstance } from './instances.mappers';

const COLUMNS =
  'id, routine_id, local_date, planned_start, planned_end, state, started_at, ended_at, created_at, updated_at';

export interface InstancesRepository {
  listInstancesByDate(localDate: string): Promise<RoutineInstance[]>;
  listInstancesInRange(from: number, to: number): Promise<RoutineInstance[]>;
  upsertInstance(instance: RoutineInstance): Promise<void>;
  updateInstanceState(
    id: string,
    state: RoutineInstanceState,
    now: number,
  ): Promise<void>;
  getInstance(id: string): Promise<RoutineInstance | null>;
}

export function createInstancesRepository(
  db: SqlExecutor,
): InstancesRepository {
  return {
    async listInstancesByDate(localDate: string): Promise<RoutineInstance[]> {
      const result = await db.execute(
        `SELECT ${COLUMNS} FROM routine_instances
         WHERE local_date = ? ORDER BY planned_start;`,
        [localDate],
      );
      return result.rows.map(rowToInstance);
    },

    async listInstancesInRange(
      from: number,
      to: number,
    ): Promise<RoutineInstance[]> {
      const result = await db.execute(
        `SELECT ${COLUMNS} FROM routine_instances
         WHERE planned_start < ? AND planned_end > ?
         ORDER BY planned_start, id;`,
        [to, from],
      );
      return result.rows.map(rowToInstance);
    },

    async upsertInstance(instance: RoutineInstance): Promise<void> {
      await db.execute(
        `INSERT INTO routine_instances (${COLUMNS})
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(routine_id, local_date) DO UPDATE SET
           planned_start = excluded.planned_start,
           planned_end = excluded.planned_end,
           state = excluded.state,
           started_at = excluded.started_at,
           ended_at = excluded.ended_at,
           updated_at = excluded.updated_at;`,
        instanceValues(instance),
      );
    },

    async updateInstanceState(
      id: string,
      state: RoutineInstanceState,
      now: number,
    ): Promise<void> {
      await db.execute(
        'UPDATE routine_instances SET state = ?, updated_at = ? WHERE id = ?;',
        [state, now, id],
      );
    },

    async getInstance(id: string): Promise<RoutineInstance | null> {
      const result = await db.execute(
        `SELECT ${COLUMNS} FROM routine_instances WHERE id = ? LIMIT 1;`,
        [id],
      );
      const row = result.rows[0];
      return row ? rowToInstance(row) : null;
    },
  };
}
