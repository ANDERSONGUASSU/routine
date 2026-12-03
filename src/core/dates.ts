import { addDays, format, parseISO } from 'date-fns';

const DATE_FORMAT = 'yyyy-MM-dd';

export function toLocalDate(epochMs: number): string {
  return format(new Date(epochMs), DATE_FORMAT);
}

export function addLocalDays(date: string, days: number): string {
  return format(addDays(parseISO(date), days), DATE_FORMAT);
}

export function compareLocalDates(a: string, b: string): number {
  if (a === b) {
    return 0;
  }
  return a < b ? -1 : 1;
}

export function eachLocalDate(from: string, to: string): string[] {
  const days: string[] = [];
  let current = from;
  while (compareLocalDates(current, to) <= 0) {
    days.push(current);
    current = addLocalDays(current, 1);
  }
  return days;
}

export function startOfLocalDate(date: string): number {
  return parseISO(date).getTime();
}

export function minutesToClock(min: number): string {
  const normalized = ((Math.trunc(min) % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(
    2,
    '0',
  )}`;
}
