import Database from 'better-sqlite3';
import type {
  SqlExecutor,
  SqliteDriver,
  SqlRow,
  SqlValue,
} from '../../src/data/sqlite/driver';

function toRows(rows: unknown[]): SqlRow[] {
  return rows.map(row => {
    const out: SqlRow = {};
    for (const [key, value] of Object.entries(row as Record<string, unknown>)) {
      if (
        value === null ||
        typeof value === 'string' ||
        typeof value === 'number'
      ) {
        out[key] = value;
      } else if (typeof value === 'bigint') {
        out[key] = Number(value);
      } else {
        out[key] = value === undefined ? null : String(value);
      }
    }
    return out;
  });
}

function createExecutor(db: Database.Database): SqlExecutor {
  return {
    async execute(sql: string, params: SqlValue[] = []) {
      const stmt = db.prepare(sql);
      if (stmt.reader) {
        return { rows: toRows(stmt.all(...params)), rowsAffected: 0 };
      }
      const info = stmt.run(...params);
      return { rows: [], rowsAffected: info.changes };
    },
  };
}

export function createSqliteTestDriver(): SqliteDriver {
  const db = new Database(':memory:');
  const executor = createExecutor(db);

  return {
    execute: executor.execute,
    async transaction(fn: (tx: SqlExecutor) => Promise<void>): Promise<void> {
      db.exec('BEGIN');
      try {
        await fn(executor);
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    async close(): Promise<void> {
      db.close();
    },
  };
}
