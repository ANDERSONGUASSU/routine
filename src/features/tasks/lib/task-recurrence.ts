import { getDate, getDay, parseISO } from 'date-fns';
import {
  everyDay,
  monthly,
  weekdays,
  weekends,
  weekly,
} from '../../../domain/recurrence/presets';
import { parseRrule, type Weekday } from '../../../domain/recurrence/rrule';
import type { RecurrenceKind } from '../tasks.types';

export const RECURRENCE_OPTIONS: ReadonlyArray<{
  id: RecurrenceKind;
  label: string;
}> = [
  { id: 'none', label: 'Nunca' },
  { id: 'daily', label: 'Todo dia' },
  { id: 'weekdays', label: 'Dias úteis' },
  { id: 'weekends', label: 'Fins de semana' },
  { id: 'weekly', label: 'Semanal' },
  { id: 'monthly', label: 'Mensal' },
];

const WORKDAYS: Weekday[] = ['MO', 'TU', 'WE', 'TH', 'FR'];
const WEEKEND_DAYS: Weekday[] = ['SA', 'SU'];
const BY_JS_DAY: Weekday[] = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const SHORT: Record<Weekday, string> = {
  MO: 'seg',
  TU: 'ter',
  WE: 'qua',
  TH: 'qui',
  FR: 'sex',
  SA: 'sáb',
  SU: 'dom',
};

function sameDays(a: Weekday[], b: Weekday[]): boolean {
  return a.length === b.length && b.every(day => a.includes(day));
}

function weekdayOf(date: string): Weekday {
  return BY_JS_DAY[getDay(parseISO(date))] ?? 'MO';
}

export function buildRrule(kind: RecurrenceKind, today: string): string | null {
  if (kind === 'daily') return everyDay();
  if (kind === 'weekdays') return weekdays();
  if (kind === 'weekends') return weekends();
  if (kind === 'weekly') return weekly([weekdayOf(today)]);
  if (kind === 'monthly') return monthly(getDate(parseISO(today)));
  return null;
}

export function recurrenceOf(rrule: string | null): RecurrenceKind {
  if (rrule === null) return 'none';
  const parsed = parseRrule(rrule);
  if (!parsed.ok) return 'none';
  const rule = parsed.value;
  if (rule.freq === 'DAILY') return 'daily';
  if (rule.freq === 'MONTHLY') return 'monthly';
  if (sameDays(rule.byDay, WORKDAYS)) return 'weekdays';
  if (sameDays(rule.byDay, WEEKEND_DAYS)) return 'weekends';
  return 'weekly';
}

export function summarizeRecurrence(
  rrule: string | null,
  dtstart: string,
): string {
  if (rrule === null) return 'Nunca';
  const parsed = parseRrule(rrule);
  if (!parsed.ok) return 'Recorrência personalizada';
  const rule = parsed.value;
  if (rule.freq === 'DAILY') {
    return rule.interval > 1 ? `A cada ${rule.interval} dias` : 'Todo dia';
  }
  if (rule.freq === 'WEEKLY') {
    if (sameDays(rule.byDay, WORKDAYS)) return 'Dias úteis';
    if (sameDays(rule.byDay, WEEKEND_DAYS)) return 'Fins de semana';
    const days = rule.byDay.length > 0 ? rule.byDay : [weekdayOf(dtstart)];
    return `Semanal (${days.map(day => SHORT[day]).join(', ')})`;
  }
  const day = rule.byMonthDay[0] ?? getDate(parseISO(dtstart));
  return `Mensal (dia ${day})`;
}
