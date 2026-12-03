import { compareLocalDates, startOfLocalDate } from '../../core/dates';
import { err, ok, type Result } from '../../core/result';

export type Weekday = 'MO' | 'TU' | 'WE' | 'TH' | 'FR' | 'SA' | 'SU';
export type Frequency = 'DAILY' | 'WEEKLY' | 'MONTHLY';
export interface RecurrenceRule {
  freq: Frequency;
  interval: number;
  byDay: Weekday[];
  byMonthDay: number[];
  count: number | null;
  until: string | null;
}

const DAYS: Weekday[] = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
const FREQS: Frequency[] = ['DAILY', 'WEEKLY', 'MONTHLY'];

function dayDiff(a: string, b: string): number {
  return Math.round((startOfLocalDate(b) - startOfLocalDate(a)) / 86400000);
}

function weekdayOf(day: string): Weekday {
  // JS Sun=0..Sat=6 -> Mon=0..Sun=6
  const js = new Date(startOfLocalDate(day)).getDay();
  return DAYS[(js + 6) % 7]!;
}

function mondayOf(day: string): number {
  const js = new Date(startOfLocalDate(day)).getDay();
  const delta = (js + 6) % 7;
  return startOfLocalDate(day) - delta * 86400000;
}

function monthIndex(day: string): number {
  const [y, m] = day.split('-').map(Number);
  return y! * 12 + (m! - 1);
}

function dayOfMonth(day: string): number {
  return Number(day.slice(8, 10));
}

function parseUntil(value: string): string | null {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  if (/^\d{8}$/.test(value)) {
    return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
  }
  return null;
}
export function parseRrule(text: string): Result<RecurrenceRule, string> {
  const raw = text.startsWith('RRULE:') ? text.slice(6) : text;
  const map = new Map<string, string>();
  for (const part of raw.split(';').filter(Boolean)) {
    const idx = part.indexOf('=');
    if (idx < 1) return err(`Invalid RRULE part: ${part}`);
    map.set(part.slice(0, idx).toUpperCase(), part.slice(idx + 1));
  }
  const freq = map.get('FREQ');
  if (!freq || !FREQS.includes(freq as Frequency))
    return err(`Unsupported FREQ: ${freq ?? 'missing'}`);
  const interval = Number(map.get('INTERVAL') ?? '1');
  if (!Number.isInteger(interval) || interval < 1)
    return err('Invalid INTERVAL');
  const byDay = (map.get('BYDAY') ?? '')
    .split(',')
    .filter(Boolean)
    .map(d => d.toUpperCase()) as Weekday[];
  if (byDay.some(d => !DAYS.includes(d))) return err('Invalid BYDAY');
  const byMonthDay = (map.get('BYMONTHDAY') ?? '')
    .split(',')
    .filter(Boolean)
    .map(Number);
  if (byMonthDay.some(n => !Number.isInteger(n) || n < 1 || n > 31))
    return err('Invalid BYMONTHDAY');
  const countRaw = map.get('COUNT');
  const count = countRaw === undefined ? null : Number(countRaw);
  if (count !== null && (!Number.isInteger(count) || count < 1))
    return err('Invalid COUNT');
  const untilRaw = map.get('UNTIL');
  const until = untilRaw === undefined ? null : parseUntil(untilRaw);
  if (untilRaw !== undefined && until === null) return err('Invalid UNTIL');
  return ok({
    freq: freq as Frequency,
    interval,
    byDay,
    byMonthDay,
    count,
    until,
  });
}

export function occursOn(
  rule: RecurrenceRule,
  dtstart: string,
  day: string,
): boolean {
  if (compareLocalDates(day, dtstart) < 0) return false;
  if (rule.until !== null && compareLocalDates(day, rule.until) > 0)
    return false;
  // COUNT is not applied here (no occurrence history); handled in Fase 2-B.
  const wd = weekdayOf(day);
  if (rule.freq === 'DAILY') {
    if (dayDiff(dtstart, day) % rule.interval !== 0) return false;
    if (rule.byDay.length > 0 && !rule.byDay.includes(wd)) return false;
    if (
      rule.byMonthDay.length > 0 &&
      !rule.byMonthDay.includes(dayOfMonth(day))
    )
      return false;
    return true;
  }
  if (rule.freq === 'WEEKLY') {
    const weeks = Math.round((mondayOf(day) - mondayOf(dtstart)) / 604800000);
    if (weeks % rule.interval !== 0) return false;
    const days = rule.byDay.length > 0 ? rule.byDay : [weekdayOf(dtstart)];
    return days.includes(wd);
  }
  const months = monthIndex(day) - monthIndex(dtstart);
  if (months % rule.interval !== 0) return false;
  const doms =
    rule.byMonthDay.length > 0 ? rule.byMonthDay : [dayOfMonth(dtstart)];
  return doms.includes(dayOfMonth(day));
}
