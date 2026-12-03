import { createCloseInstance } from '../../src/data/routines/close-instance';
import { makeInstance, makeOccurrence, makeTask } from '../support/fixtures';
import {
  makeCloseFakes,
  type CloseOptions,
} from './support/close-instance-fakes';
import { NOW } from './support/fixed-clock';

const last = makeInstance({ id: 'i1' });

type LastOptions = Omit<CloseOptions, 'pending'>;

function arrange(options: LastOptions = {}) {
  const occurrence = makeOccurrence({
    id: 'o1',
    taskId: 'task-1',
    routineInstanceId: 'i1',
    scheduledDate: '2026-03-10',
  });
  return makeCloseFakes({ pending: [occurrence], ...options });
}

async function closeLast(options: LastOptions = {}) {
  const fakes = arrange(options);
  await createCloseInstance(fakes.deps).close(last, null);
  return fakes;
}

describe('closeInstance (última rotina, sem carry)', () => {
  it('deve marcar missed quando a policy é missed', async () => {
    const task = makeTask({
      id: 'task-1',
      rrule: 'FREQ=DAILY',
      dtstart: '2026-03-01',
      carryOverPolicy: 'missed',
    });

    const { log } = await closeLast({ tasks: [task] });

    expect(log.status).toEqual([{ id: 'o1', status: 'missed', now: NOW }]);
    expect(log.inserted).toEqual([]);
    expect(log.materialized).toEqual([]);
  });

  it('deve marcar missed quando a task não recorre', async () => {
    const task = makeTask({
      id: 'task-1',
      rrule: null,
      carryOverPolicy: 'accumulate',
    });

    const { log } = await closeLast({ tasks: [task] });

    expect(log.status).toEqual([{ id: 'o1', status: 'missed', now: NOW }]);
    expect(log.inserted).toEqual([]);
  });

  it('deve marcar missed quando atinge o teto de acúmulo', async () => {
    const task = makeTask({
      id: 'task-1',
      rrule: 'FREQ=DAILY',
      dtstart: '2026-03-01',
      carryOverPolicy: 'accumulate',
    });

    const { log } = await closeLast({
      tasks: [task],
      carryCount: 7,
      maxCarryDays: 7,
    });

    expect(log.status).toEqual([{ id: 'o1', status: 'missed', now: NOW }]);
    expect(log.inserted).toEqual([]);
  });

  it('deve marcar missed quando o UNTIL da recorrência já venceu', async () => {
    const task = makeTask({
      id: 'task-1',
      rrule: 'FREQ=DAILY;UNTIL=2026-03-09',
      dtstart: '2026-03-01',
      carryOverPolicy: 'accumulate',
    });

    const { log } = await closeLast({ tasks: [task] });

    expect(log.status).toEqual([{ id: 'o1', status: 'missed', now: NOW }]);
    expect(log.inserted).toEqual([]);
    expect(log.materialized).toEqual([]);
  });

  it('deve marcar missed quando a task não existe', async () => {
    const { log } = await closeLast({ tasks: [] });

    expect(log.status).toEqual([{ id: 'o1', status: 'missed', now: NOW }]);
    expect(log.inserted).toEqual([]);
  });
});
