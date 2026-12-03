import { addLocalDays, compareLocalDates } from '../../core/dates';
import { occursOn, type RecurrenceRule } from './rrule';

const MAX_ITERATIONS = 3660;

/**
 * Returns the first occurrence strictly after `after` (exclusive), or null when
 * the rule produces no occurrence within the safety window.
 */
export function nextDueDate(
  rule: RecurrenceRule,
  dtstart: string,
  after: string,
): string | null {
  const afterNext = addLocalDays(after, 1);
  let candidate =
    compareLocalDates(dtstart, afterNext) > 0 ? dtstart : afterNext;
  for (let i = 0; i < MAX_ITERATIONS; i += 1) {
    if (occursOn(rule, dtstart, candidate)) {
      return candidate;
    }
    candidate = addLocalDays(candidate, 1);
  }
  return null;
}
