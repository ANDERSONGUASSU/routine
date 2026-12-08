import type {
  BuildSnapshotInput,
  SnapshotInstance,
} from '../../../domain/blocking/policy.types';
import {
  HORIZON_LOOKAHEAD_MS,
  HORIZON_LOOKBACK_MS,
} from '../../../domain/blocking/policy.types';
import type { PolicySyncDeps } from './sync-types';
import { horizonDays } from './sync-days';
import { toBlockedAppPolicies } from './snapshot-apps';
import { toSnapshotInstance } from './snapshot-instance';
import { currentTimezone, parsePausedUntil } from './sync-utils';

const PAUSED_KEY = 'blocking.pausedUntil';

export async function loadSnapshotInput(
  deps: PolicySyncDeps,
  now: number,
): Promise<BuildSnapshotInput> {
  for (const day of horizonDays(now)) {
    await deps.materializeDay(day);
  }

  const horizonEnd = now + HORIZON_LOOKAHEAD_MS;
  const [routines, instances, apps, exceptions, pausedRaw] = await Promise.all([
    deps.repositories.routines.listRoutines(),
    deps.repositories.instances.listInstancesInRange(
      now - HORIZON_LOOKBACK_MS,
      horizonEnd,
    ),
    deps.repositories.blockedApps.listBlockedApps(),
    deps.repositories.blockingExceptions.listExceptionPackages(),
    deps.repositories.settings.get(PAUSED_KEY, null),
  ]);

  const byId = new Map(routines.map(routine => [routine.id, routine]));
  const snapshotInstances: SnapshotInstance[] = [];
  for (const instance of instances) {
    const routine = byId.get(instance.routineId);
    if (!routine) {
      continue;
    }
    snapshotInstances.push(
      await toSnapshotInstance(
        instance,
        routine,
        deps.repositories.occurrences,
      ),
    );
  }

  return {
    now,
    timezone: currentTimezone(),
    horizonEnd,
    pausedUntil: parsePausedUntil(pausedRaw),
    allowlist: exceptions,
    apps: toBlockedAppPolicies(apps),
    instances: snapshotInstances,
  };
}
