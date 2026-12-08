import { buildSnapshot } from '../../../domain/blocking/build-snapshot';
import { logger } from '../../../lib/logger';
import { loadSnapshotInput } from './load-snapshot-input';
import { scheduleBoundaries } from './schedule-boundaries';
import type { PolicySyncDeps, PolicySyncResult } from './sync-types';
import { messageOf } from './sync-utils';

export async function syncPolicySnapshot(
  deps: PolicySyncDeps,
): Promise<PolicySyncResult> {
  const now = deps.clock.now();
  try {
    const input = await loadSnapshotInput(deps, now);
    const built = buildSnapshot(input);
    if (built.droppedSegments > 0 || built.droppedPackages > 0) {
      logger.warn('policy snapshot truncated', {
        segments: built.droppedSegments,
        packages: built.droppedPackages,
      });
    }
    await deps.bridge.writePolicySnapshot(JSON.stringify(built.snapshot));
    scheduleBoundaries(built.snapshot);
    return {
      written: true,
      segmentCount: built.snapshot.segments.length,
      droppedSegments: built.droppedSegments,
      droppedPackages: built.droppedPackages,
    };
  } catch (error) {
    logger.warn('policy snapshot sync failed', error);
    return {
      written: false,
      segmentCount: 0,
      droppedSegments: 0,
      droppedPackages: 0,
      error: messageOf(error),
    };
  }
}

export type { PolicySyncDeps, PolicySyncResult } from './sync-types';
