import { createOpSqliteDriver } from './op-sqlite-driver';
import type { SqliteDriver } from './driver';

// Only opens the connection. The bootstrap is responsible for runMigrations().
export async function openDatabase(): Promise<SqliteDriver> {
  return createOpSqliteDriver();
}
