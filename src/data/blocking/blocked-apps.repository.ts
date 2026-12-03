import type { BlockedApp } from '../../domain/routine/types';
import type { SqlExecutor } from '../sqlite/driver';
import { blockedAppValues, rowToBlockedApp } from './blocked-apps.mappers';

export interface BlockedAppsRepository {
  listBlockedApps(): Promise<BlockedApp[]>;
  replaceBlockedApps(apps: BlockedApp[]): Promise<void>;
}

export function createBlockedAppsRepository(
  db: SqlExecutor,
): BlockedAppsRepository {
  return {
    async listBlockedApps(): Promise<BlockedApp[]> {
      const result = await db.execute(
        'SELECT package, label, enabled, scope, created_at FROM blocked_apps ORDER BY label;',
      );
      return result.rows.map(rowToBlockedApp);
    },

    async replaceBlockedApps(apps: BlockedApp[]): Promise<void> {
      await db.execute('DELETE FROM blocked_apps;');
      for (const app of apps) {
        await db.execute(
          `INSERT INTO blocked_apps (package, label, enabled, scope, created_at)
           VALUES (?, ?, ?, ?, ?);`,
          blockedAppValues(app),
        );
      }
    },
  };
}
