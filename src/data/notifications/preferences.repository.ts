import type { SettingsRepository } from '../settings/settings.repository';

export interface NotificationPreferences {
  enabled: boolean;
  taskRemindersEnabled: boolean;
  routineStartEnabled: boolean;
  routineEndEnabled: boolean;
  routineCompletedEnabled: boolean;
  defaultOffsets: number[];
}

export interface NotificationPreferencesRepository {
  get(): Promise<NotificationPreferences>;
  set(values: Partial<NotificationPreferences>, now: number): Promise<void>;
}

const DEFAULTS: NotificationPreferences = {
  enabled: true,
  taskRemindersEnabled: true,
  routineStartEnabled: true,
  routineEndEnabled: true,
  routineCompletedEnabled: true,
  defaultOffsets: [10],
};

const KEYS: Record<keyof NotificationPreferences, string> = {
  enabled: 'notifications.enabled',
  taskRemindersEnabled: 'notifications.tasks.enabled',
  routineStartEnabled: 'notifications.routine.start',
  routineEndEnabled: 'notifications.routine.end',
  routineCompletedEnabled: 'notifications.routine.completed',
  defaultOffsets: 'notifications.defaultOffsets',
};

function parseEnabled(value: string | null, fallback: boolean): boolean {
  return value === '1' ? true : value === '0' ? false : fallback;
}

function parseOffsets(value: string | null): number[] {
  if (value === null) return [...DEFAULTS.defaultOffsets];
  try {
    const parsed: unknown = JSON.parse(value);
    if (
      !Array.isArray(parsed) ||
      parsed.length > 3 ||
      parsed.some(item => !Number.isInteger(item) || item < 0 || item > 1440)
    ) {
      return [...DEFAULTS.defaultOffsets];
    }
    return [...new Set(parsed as number[])];
  } catch {
    return [...DEFAULTS.defaultOffsets];
  }
}

export function createNotificationPreferencesRepository(
  settings: SettingsRepository,
): NotificationPreferencesRepository {
  return {
    async get() {
      const values = await Promise.all(
        (Object.keys(KEYS) as Array<keyof NotificationPreferences>).map(key =>
          settings.get(KEYS[key]),
        ),
      );
      const [enabled, tasks, start, end, completed, offsets] = values;
      return {
        enabled: parseEnabled(enabled ?? null, DEFAULTS.enabled),
        taskRemindersEnabled: parseEnabled(
          tasks ?? null,
          DEFAULTS.taskRemindersEnabled,
        ),
        routineStartEnabled: parseEnabled(
          start ?? null,
          DEFAULTS.routineStartEnabled,
        ),
        routineEndEnabled: parseEnabled(
          end ?? null,
          DEFAULTS.routineEndEnabled,
        ),
        routineCompletedEnabled: parseEnabled(
          completed ?? null,
          DEFAULTS.routineCompletedEnabled,
        ),
        defaultOffsets: parseOffsets(offsets ?? null),
      };
    },
    async set(values, now) {
      for (const key of Object.keys(values) as Array<
        keyof NotificationPreferences
      >) {
        const value = values[key];
        if (value === undefined) continue;
        const encoded =
          key === 'defaultOffsets' ? JSON.stringify(value) : value ? '1' : '0';
        await settings.set(KEYS[key], encoded, now);
      }
    },
  };
}
