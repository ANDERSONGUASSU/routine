import { createCloseInstance } from '../../src/data/routines/close-instance';
import { makeInstance, makeOccurrence, makeTask } from '../support/fixtures';
import {
  makeCloseFakes,
  type CloseOptions,
} from './support/close-instance-fakes';
import { NOW } from './support/fixed-clock';

const last = makeInstance({ id: 'i1' });
const recurring = makeTask({
  id: 'task-1',
  routineId: 'routine-1',
  rrule: 'FREQ=DAILY',
  dtstart: '2026-03-01',
  carryOverPolicy: 'accumulate',
});

function arrange(kind: 'regular' | 'carry' = 'regular') {
  const occurrence = makeOccurrence({
    id: 'o1',
    taskId: 'task-1',
    routineInstanceId: 'i1',
    scheduledDate: '2026-03-10',
    originDate: '2026-03-08',
    kind,
  });
  const tomorrow = makeInstance({
    id: 'i2',
    routineId: 'routine-1',
    localDate: '2026-03-11',
  });
  const options: CloseOptions = {
    pending: [occurrence],
    tasks: [recurring],
    instances: [tomorrow],
    carryCount: 2,
    maxCarryDays: 7,
  };
  return makeCloseFakes(options);
}

describe('closeInstance (última rotina, carry)', () => {
  it('deve inserir carry quando recorrente accumulate dentro do teto', async () => {
    const { deps, log, occurrences } = arrange();

    await createCloseInstance(deps).close(last, null);

    expect(log.materialized).toEqual(['2026-03-11']);
    expect(log.inserted).toHaveLength(1);
    expect(log.inserted[0]).toMatchObject({
      taskId: 'task-1',
      routineInstanceId: 'i2',
      scheduledDate: '2026-03-11',
      originDate: '2026-03-08',
      kind: 'carry',
      status: 'pending',
      carriedFromId: 'o1',
      createdAt: NOW,
      updatedAt: NOW,
    });
    expect(log.status).toEqual([{ id: 'o1', status: 'postponed', now: NOW }]);
    expect(occurrences.find(item => item.id === 'o1')?.status).toBe(
      'postponed',
    );
  });

  it('deve mover a mesma linha quando a ocorrência já é carry', async () => {
    const { deps, log } = arrange('carry');

    await createCloseInstance(deps).close(last, null);

    expect(log.rescheduled).toEqual([
      { id: 'o1', scheduledDate: '2026-03-11', now: NOW },
    ]);
    expect(log.moved).toEqual([{ id: 'o1', instanceId: 'i2', now: NOW }]);
    expect(log.inserted).toEqual([]);
    expect(log.status).toEqual([]);
  });
});
