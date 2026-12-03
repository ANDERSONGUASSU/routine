import {
  open,
  type DB,
  type QueryResult,
  type Scalar,
  type Transaction,
} from '@op-engineering/op-sqlite';
import type { SqlExecutor, SqliteDriver, SqlRow, SqlValue } from './driver';

function toRow(row: Record<string, Scalar>): SqlRow {
  const result: SqlRow = {};
  for (const [key, value] of Object.entries(row)) {
    if (typeof value === 'string' || typeof value === 'number') {
      result[key] = value;
    } else if (value === null || value === undefined) {
      result[key] = null;
    } else {
      result[key] = String(value);
    }
  }
  return result;
}

function toResult(result: QueryResult): {
  rows: SqlRow[];
  rowsAffected: number;
} {
  return {
    rows: result.rows.map(toRow),
    rowsAffected: result.rowsAffected ?? 0,
  };
}

function executor(
  execute: (sql: string, params?: Scalar[]) => Promise<QueryResult>,
): SqlExecutor {
  return {
    execute: async (sql: string, params: SqlValue[] = []) =>
      toResult(await execute(sql, params)),
  };
}

export function createOpSqliteDriver(name = 'rotina.db'): SqliteDriver {
  const db: DB = open({ name });
  const ready = db
    .execute('PRAGMA foreign_keys = ON;')
    .then(() => db.execute('PRAGMA journal_mode = WAL;'))
    .then(() => undefined);

  const main = executor(async (sql, params) => {
    await ready;
    return db.execute(sql, params);
  });

  return {
    execute: main.execute,
    async transaction(fn: (tx: SqlExecutor) => Promise<void>): Promise<void> {
      await ready;
      await db.transaction(async (tx: Transaction) => {
        await fn(executor(async (sql, params) => tx.execute(sql, params)));
      });
    },
    async close(): Promise<void> {
      await ready;
      await db.closeAsync();
    },
  };
}
