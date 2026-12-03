import type { Routine } from '../../domain/routine/types';
import type { SqlExecutor } from '../sqlite/driver';
import {
  rowToRoutine,
  routineUpdateValues,
  routineValues,
} from './routines.mappers';

const COLUMNS =
  'id, name, start_min, end_min, enabled, color, icon, position, block_policy, created_at, updated_at, deleted_at';

export interface RoutinesRepository {
  listRoutines(): Promise<Routine[]>;
  getRoutine(id: string): Promise<Routine | null>;
  insertRoutine(routine: Routine): Promise<void>;
  updateRoutine(routine: Routine): Promise<void>;
  deleteRoutine(id: string, now: number): Promise<void>;
}

export function createRoutinesRepository(db: SqlExecutor): RoutinesRepository {
  return {
    async listRoutines(): Promise<Routine[]> {
      const result = await db.execute(
        `SELECT ${COLUMNS} FROM routines
         WHERE deleted_at IS NULL
         ORDER BY position, created_at;`,
      );
      return result.rows.map(rowToRoutine);
    },

    async getRoutine(id: string): Promise<Routine | null> {
      const result = await db.execute(
        `SELECT ${COLUMNS} FROM routines WHERE id = ? LIMIT 1;`,
        [id],
      );
      const row = result.rows[0];
      return row ? rowToRoutine(row) : null;
    },

    async insertRoutine(routine: Routine): Promise<void> {
      await db.execute(
        `INSERT INTO routines (${COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        routineValues(routine),
      );
    },

    async updateRoutine(routine: Routine): Promise<void> {
      await db.execute(
        `UPDATE routines SET name = ?, start_min = ?, end_min = ?, enabled = ?,
           color = ?, icon = ?, position = ?, block_policy = ?, updated_at = ?,
           deleted_at = ?
         WHERE id = ?;`,
        routineUpdateValues(routine),
      );
    },

    async deleteRoutine(id: string, now: number): Promise<void> {
      await db.execute(
        `UPDATE routines SET deleted_at = ?, updated_at = ? WHERE id = ?;`,
        [now, now, id],
      );
    },
  };
}
