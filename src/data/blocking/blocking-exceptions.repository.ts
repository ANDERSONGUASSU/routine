import type { SqlExecutor } from '../sqlite/driver';
import { textValue } from '../sqlite/values';

export interface BlockingExceptionsRepository {
  listExceptionPackages(): Promise<string[]>;
  upsertException(packageName: string, now: number): Promise<void>;
  deleteException(packageName: string): Promise<void>;
}

export function createBlockingExceptionsRepository(
  db: SqlExecutor,
): BlockingExceptionsRepository {
  return {
    async listExceptionPackages(): Promise<string[]> {
      const result = await db.execute(
        'SELECT package FROM blocking_exceptions ORDER BY package;',
      );
      return result.rows.map(row => textValue(row, 'package'));
    },

    async upsertException(packageName: string, now: number): Promise<void> {
      await db.execute(
        `INSERT INTO blocking_exceptions (package, created_at)
         VALUES (?, ?)
         ON CONFLICT(package) DO NOTHING;`,
        [packageName, now],
      );
    },

    async deleteException(packageName: string): Promise<void> {
      await db.execute('DELETE FROM blocking_exceptions WHERE package = ?;', [
        packageName,
      ]);
    },
  };
}
