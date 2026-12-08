import { resolveScope } from './resolve-scope';
import {
  HORIZON_LOOKBACK_MS,
  MAX_PACKAGES_PER_SEGMENT,
  MAX_SEGMENTS,
  POLICY_SCHEMA_VERSION,
} from './policy.types';
import type {
  BuildSnapshotInput,
  BuildSnapshotResult,
  PolicySegment,
  SnapshotInstance,
} from './policy.types';

function inRange(
  instance: SnapshotInstance,
  now: number,
  horizonEnd: number,
): boolean {
  return (
    instance.start < horizonEnd && instance.end > now - HORIZON_LOOKBACK_MS
  );
}

export function buildSnapshot(input: BuildSnapshotInput): BuildSnapshotResult {
  const maxSegments = input.maxSegments ?? MAX_SEGMENTS;
  const maxPackages = input.maxPackages ?? MAX_PACKAGES_PER_SEGMENT;
  let droppedPackages = 0;
  const segments: PolicySegment[] = [];

  const eligible = input.instances
    .filter(item => item.blocking && item.requiredTotal > 0)
    .filter(item => inRange(item, input.now, input.horizonEnd))
    .sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));

  for (const instance of eligible) {
    const resolved = resolveScope(
      input.apps,
      input.allowlist,
      instance.start,
      instance.end,
      instance.routineId,
    );
    for (const part of resolved) {
      const limited = part.packages.slice(0, maxPackages);
      droppedPackages += part.packages.length - limited.length;
      segments.push({
        start: part.start,
        end: part.end,
        instanceId: instance.id,
        routineId: instance.routineId,
        routineName: instance.routineName,
        requiredTotal: instance.requiredTotal,
        requiredPending: instance.requiredPending,
        pendingTitles: [...instance.pendingTitles],
        message: instance.message,
        packages: limited,
      });
    }
  }

  segments.sort(
    (a, b) => a.start - b.start || a.instanceId.localeCompare(b.instanceId),
  );
  const droppedSegments = Math.max(0, segments.length - maxSegments);
  const kept = segments.slice(0, maxSegments);

  return {
    snapshot: {
      schemaVersion: POLICY_SCHEMA_VERSION,
      generatedAt: input.now,
      timezone: input.timezone,
      horizonEnd: input.horizonEnd,
      pausedUntil: input.pausedUntil,
      allowlist: [...input.allowlist].sort(),
      segments: kept,
    },
    droppedSegments,
    droppedPackages,
  };
}
