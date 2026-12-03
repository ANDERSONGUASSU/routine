import type { Weekday } from './rrule';

export function everyDay(): string {
  return 'FREQ=DAILY';
}

export function everyNDays(n: number): string {
  return `FREQ=DAILY;INTERVAL=${n}`;
}

export function weekdays(): string {
  return 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR';
}

export function weekends(): string {
  return 'FREQ=WEEKLY;BYDAY=SA,SU';
}

export function weekly(days: Weekday[]): string {
  return `FREQ=WEEKLY;BYDAY=${days.join(',')}`;
}

export function monthly(day: number): string {
  return `FREQ=MONTHLY;BYMONTHDAY=${day}`;
}
