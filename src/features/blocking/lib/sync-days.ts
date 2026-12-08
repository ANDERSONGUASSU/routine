import { eachLocalDate, toLocalDate } from '../../../core/dates';
import {
  HORIZON_LOOKAHEAD_MS,
  HORIZON_LOOKBACK_MS,
} from '../../../domain/blocking/policy.types';

export function horizonDays(now: number): string[] {
  const from = toLocalDate(now - HORIZON_LOOKBACK_MS);
  const to = toLocalDate(now + HORIZON_LOOKAHEAD_MS);
  return eachLocalDate(from, to);
}
