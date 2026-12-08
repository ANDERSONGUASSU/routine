import type { PolicySnapshotV2 } from '../../../domain/blocking/policy.types';
import { logger } from '../../../lib/logger';

const MAX_BOUNDARIES = 20;

/**
 * Native alarm scheduling lands with the scheduler service. Keeping the call
 * site here makes the sync pipeline complete and testable today.
 */
export function scheduleBoundaries(snapshot: PolicySnapshotV2): void {
  const boundaries = snapshot.segments.flatMap(segment => [
    segment.start,
    segment.end,
  ]);
  if (snapshot.pausedUntil !== null) {
    boundaries.push(snapshot.pausedUntil);
  }
  const unique = [...new Set(boundaries)]
    .sort((a, b) => a - b)
    .slice(0, MAX_BOUNDARIES);
  logger.debug('policy boundaries ready', { count: unique.length });
}
