import type { SqliteDriver, SqlRow } from './driver';
import { migrations } from './migrations';
import type { Migration } from './migrations/types';

function readUserVersion(row: SqlRow | undefined): number {
  const value = row?.user_version;
  if (typeof value === 'number') {
    return value;
  }
  const parsed = Number(value ?? 0);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function isPragma(statement: string): boolean {
  return statement.trim().toUpperCase().startsWith('PRAGMA');
}

async function applyMigration(
  driver: SqliteDriver,
  migration: Migration,
): Promise<void> {
  // journal_mode/WAL and foreign_keys cannot be applied inside a transaction.
  for (const statement of migration.statements.filter(isPragma)) {
    await driver.execute(statement);
  }
  const ddl = migration.statements.filter(statement => !isPragma(statement));
  await driver.transaction(async tx => {
    for (const statement of ddl) {
      await tx.execute(statement);
    }
  });
  await driver.execute(`PRAGMA user_version = ${migration.version};`);
}

export async function runMigrations(driver: SqliteDriver): Promise<number> {
  const result = await driver.execute('PRAGMA user_version;');
  let current = readUserVersion(result.rows[0]);
  const pending = migrations
    .filter(migration => migration.version > current)
    .sort((a, b) => a.version - b.version);

  for (const migration of pending) {
    await applyMigration(driver, migration);
    current = migration.version;
  }

  return current;
}
