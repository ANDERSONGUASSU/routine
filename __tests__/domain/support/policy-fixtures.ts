import type {
  BlockedAppPolicy,
  BuildSnapshotInput,
  SnapshotInstance,
} from '../../../src/domain/blocking/policy.types';

export const NOW = new Date(2026, 4, 20, 12, 0, 0, 0).getTime();

export const at = (day: number, hour: number, minute = 0): number =>
  new Date(2026, 4, day, hour, minute, 0, 0).getTime();

export function instance(o: Partial<SnapshotInstance> = {}): SnapshotInstance {
  return {
    id: 'i1',
    routineId: 'r1',
    routineName: 'Manhã',
    blocking: true,
    start: at(20, 10),
    end: at(20, 13),
    requiredTotal: 2,
    requiredPending: 1,
    pendingTitles: ['Estudar'],
    message: 'Conclua',
    ...o,
  };
}

export function app(o: Partial<BlockedAppPolicy> = {}): BlockedAppPolicy {
  return {
    packageName: 'com.instagram.android',
    enabled: true,
    scope: 'all',
    routineIds: [],
    windows: [],
    ...o,
  };
}

export function input(o: Partial<BuildSnapshotInput> = {}): BuildSnapshotInput {
  return {
    now: NOW,
    timezone: 'America/Sao_Paulo',
    horizonEnd: NOW + 36 * 60 * 60 * 1000,
    pausedUntil: null,
    allowlist: [],
    apps: [app()],
    instances: [instance()],
    ...o,
  };
}
