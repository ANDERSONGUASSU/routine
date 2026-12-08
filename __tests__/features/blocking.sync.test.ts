import type { Clock } from '../../src/core/clock';
import type { PolicySyncRepositories } from '../../src/features/blocking/lib/sync-types';
import { syncPolicySnapshot } from '../../src/features/blocking/lib/sync';
import {
  makeBlockedApp,
  makeInstance,
  makeOccurrence,
  makeRoutine,
} from '../support/fixtures';

const NOW = 1_700_000_000_000;
const clock: Clock = { now: () => NOW };

function repositories(
  pausedUntil: string | null = null,
): PolicySyncRepositories {
  const routine = makeRoutine({ name: 'Manhã' });
  const instance = makeInstance({
    id: 'i1',
    plannedStart: NOW - 60 * 60 * 1000,
    plannedEnd: NOW + 60 * 60 * 1000,
  });
  const pending = {
    ...makeOccurrence({ id: 'o1' }),
    isRequired: true,
    title: 'Estudar',
  };
  return {
    routines: { listRoutines: async () => [routine] },
    instances: { listInstancesInRange: async () => [instance] },
    occurrences: {
      countRequiredTotal: async () => 2,
      countRequiredPending: async () => 1,
      listPendingByInstance: async () => [pending],
    },
    blockedApps: {
      listBlockedApps: async () => [
        makeBlockedApp({ packageName: 'com.instagram.android' }),
      ],
    },
    blockingExceptions: {
      listExceptionPackages: async () => ['com.example.exception'],
    },
    settings: { get: async () => pausedUntil },
  } as unknown as PolicySyncRepositories;
}

describe('policy snapshot sync', () => {
  it('deve gravar snapshot v2 com segmento e excecao quando le o banco', async () => {
    const written: string[] = [];
    const materializeDay = jest.fn(async () => undefined);
    const result = await syncPolicySnapshot({
      clock,
      repositories: repositories(String(NOW + 60_000)),
      materializeDay,
      bridge: {
        writePolicySnapshot: async json => {
          written.push(json);
        },
      },
    });

    expect(result).toMatchObject({ written: true, segmentCount: 1 });
    expect(materializeDay).toHaveBeenCalled();
    const snapshot = JSON.parse(written[0] ?? '{}');
    expect(snapshot.schemaVersion).toBe(2);
    expect(snapshot.allowlist).toEqual(['com.example.exception']);
    expect(snapshot.pausedUntil).toBe(NOW + 60_000);
    expect(snapshot.segments[0].packages).toEqual(['com.instagram.android']);
  });

  it('deve falhar aberto quando a ponte rejeita a escrita', async () => {
    const result = await syncPolicySnapshot({
      clock,
      repositories: repositories(),
      materializeDay: async () => undefined,
      bridge: {
        writePolicySnapshot: async () => {
          throw new Error('boom');
        },
      },
    });
    expect(result).toMatchObject({
      written: false,
      segmentCount: 0,
      error: 'boom',
    });
  });
});
