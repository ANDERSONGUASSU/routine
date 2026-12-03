import type { SqlExecutor } from '../sqlite/driver';
import { textValue } from '../sqlite/values';

const LAST_RECONCILED_DATE = 'last_reconciled_date';
const MAX_CARRY_DAYS = 'max_carry_days';
const DEFAULT_MAX_CARRY_DAYS = 7;

export interface SettingsRepository {
  get(key: string, fallback?: string | null): Promise<string | null>;
  set(key: string, value: string, now: number): Promise<void>;
  getLastReconciledDate(): Promise<string | null>;
  setLastReconciledDate(date: string, now: number): Promise<void>;
  getMaxCarryDays(): Promise<number>;
  setMaxCarryDays(days: number, now: number): Promise<void>;
}

export function createSettingsRepository(db: SqlExecutor): SettingsRepository {
  async function get(
    key: string,
    fallback: string | null = null,
  ): Promise<string | null> {
    const result = await db.execute(
      'SELECT value FROM settings WHERE key = ? LIMIT 1;',
      [key],
    );
    const row = result.rows[0];
    return row ? textValue(row, 'value') : fallback;
  }

  async function set(key: string, value: string, now: number): Promise<void> {
    await db.execute(
      `INSERT INTO settings (key, value, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET
         value = excluded.value,
         updated_at = excluded.updated_at;`,
      [key, value, now],
    );
  }

  return {
    get,
    set,
    getLastReconciledDate: () => get(LAST_RECONCILED_DATE, null),
    setLastReconciledDate: (date: string, now: number) =>
      set(LAST_RECONCILED_DATE, date, now),

    async getMaxCarryDays(): Promise<number> {
      const raw = await get(MAX_CARRY_DAYS, null);
      if (raw === null || raw.trim() === '') {
        return DEFAULT_MAX_CARRY_DAYS;
      }
      const parsed = Number(raw);
      return Number.isInteger(parsed) && parsed >= 0
        ? parsed
        : DEFAULT_MAX_CARRY_DAYS;
    },

    async setMaxCarryDays(days: number, now: number): Promise<void> {
      const normalized = Number.isFinite(days)
        ? Math.max(0, Math.trunc(days))
        : 0;
      await set(MAX_CARRY_DAYS, String(normalized), now);
    },
  };
}
