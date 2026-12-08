import { buildSnapshot } from '../../src/domain/blocking/build-snapshot';
import type {
  BlockedAppPolicy,
  BuildSnapshotInput,
  PolicyWindow,
  SnapshotInstance,
} from '../../src/domain/blocking/policy.types';

const at = (day: number, hour: number, minute = 0): number =>
  new Date(2026, 4, day, hour, minute, 0, 0).getTime();
const NOW = at(20, 12);
const dayBit = (day: number): number =>
  (new Date(2026, 4, day).getDay() + 6) % 7;

function window(
  startMin: number,
  endMin: number,
  days = 1 << dayBit(20),
): PolicyWindow {
  return { days, startMin, endMin };
}

function app(windows: PolicyWindow[]): BlockedAppPolicy {
  return {
    packageName: 'com.instagram.android',
    enabled: true,
    scope: 'schedule',
    routineIds: [],
    windows,
  };
}

function instance(start: number, end: number): SnapshotInstance {
  return {
    id: 'i1',
    routineId: 'r1',
    routineName: 'Manhã',
    blocking: true,
    start,
    end,
    requiredTotal: 1,
    requiredPending: 1,
    pendingTitles: [],
    message: 'Conclua',
  };
}

function input(o: Partial<BuildSnapshotInput>): BuildSnapshotInput {
  return {
    now: NOW,
    timezone: 'America/Sao_Paulo',
    horizonEnd: NOW + 36 * 60 * 60 * 1000,
    pausedUntil: null,
    allowlist: [],
    apps: [app([window(11 * 60, 12 * 60)])],
    instances: [instance(at(20, 10), at(20, 13))],
    ...o,
  };
}

describe('build snapshot windows', () => {
  it('deve recortar a instancia quando janela fica dentro dela', () => {
    const result = buildSnapshot(input({}));
    expect(result.snapshot.segments).toEqual([
      expect.objectContaining({
        start: at(20, 11),
        end: at(20, 12),
        packages: ['com.instagram.android'],
      }),
    ]);
  });

  it('deve suportar janela que cruza a meia-noite', () => {
    const result = buildSnapshot(
      input({
        apps: [app([window(22 * 60, 5 * 60 + 30)])],
        instances: [instance(at(20, 21), at(21, 7))],
      }),
    );
    expect(result.snapshot.segments[0]).toMatchObject({
      start: at(20, 22),
      end: at(21, 5, 30),
      packages: ['com.instagram.android'],
    });
  });

  it('deve ignorar janela em outro dia da semana', () => {
    const result = buildSnapshot(
      input({
        apps: [app([window(11 * 60, 12 * 60, 1 << dayBit(21))])],
      }),
    );
    expect(result.snapshot.segments).toHaveLength(0);
  });
});
