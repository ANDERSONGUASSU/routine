export const MAX_REMINDERS = 3;
export const MAX_REMINDER_MIN = 1440;
export const REMINDER_PRESETS = [0, 5, 10, 15, 30] as const;

export function reminderLabel(offset: number): string {
  return offset === 0 ? 'No horário' : `${offset} min`;
}
