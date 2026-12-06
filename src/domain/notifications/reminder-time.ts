import {
  addLocalDays,
  eachLocalDate,
  startOfLocalDate,
  toLocalDate,
} from '../../core/dates';

const WINDOW_DAYS = 7;

export function reminderDates(now: number): string[] {
  const first = toLocalDate(now);
  return eachLocalDate(first, addLocalDays(first, WINDOW_DAYS - 1));
}

export function reminderAt(
  localDate: string,
  referenceMin: number,
  offset: number,
): number {
  const date = new Date(startOfLocalDate(localDate));
  date.setMinutes(referenceMin - offset);
  return date.getTime();
}
