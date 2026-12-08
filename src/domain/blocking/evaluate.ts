import { isNativeAllowed } from './native-allowlist';
import {
  CLOCK_SKEW_MS,
  MAX_AGE_MS,
  POLICY_SCHEMA_VERSION,
} from './policy.types';
import type {
  PolicyDecision,
  PolicySegment,
  PolicySnapshotV2,
} from './policy.types';

export type PolicySnapshotLike = Omit<PolicySnapshotV2, 'schemaVersion'> & {
  schemaVersion: number;
};

function isStale(snapshot: PolicySnapshotLike, now: number): boolean {
  return (
    now - snapshot.generatedAt > MAX_AGE_MS ||
    snapshot.generatedAt > now + CLOCK_SKEW_MS
  );
}

function activeSegments(
  snapshot: PolicySnapshotLike,
  now: number,
): PolicySegment[] {
  return snapshot.segments.filter(
    segment => segment.start <= now && now < segment.end,
  );
}

export function evaluate(
  now: number,
  packageName: string,
  snapshot: PolicySnapshotLike | null,
): PolicyDecision {
  if (isNativeAllowed(packageName)) {
    return { outcome: 'allow', reason: 'ALLOWLIST' };
  }
  if (!snapshot || snapshot.schemaVersion !== POLICY_SCHEMA_VERSION) {
    return { outcome: 'allow', reason: 'FAIL_OPEN' };
  }
  if (isStale(snapshot, now)) {
    return { outcome: 'allow', reason: 'STALE' };
  }
  if (snapshot.allowlist.includes(packageName)) {
    return { outcome: 'allow', reason: 'EXCEPTION' };
  }
  if (snapshot.pausedUntil !== null && now < snapshot.pausedUntil) {
    return { outcome: 'allow', reason: 'PAUSED' };
  }
  const active = activeSegments(snapshot, now);
  if (active.length === 0) {
    return { outcome: 'allow', reason: 'NO_ACTIVE_SEGMENT' };
  }
  const matching = active.filter(segment =>
    segment.packages.includes(packageName),
  );
  if (matching.length === 0) {
    return { outcome: 'allow', reason: 'NOT_SELECTED' };
  }
  const blocking = matching
    .filter(segment => segment.requiredPending > 0)
    .sort(
      (a, b) => a.start - b.start || a.instanceId.localeCompare(b.instanceId),
    );
  const chosen = blocking[0];
  if (!chosen) {
    return { outcome: 'allow', reason: 'ALL_REQUIRED_DONE' };
  }
  return { outcome: 'block', reason: 'PENDING_REQUIRED', segment: chosen };
}
