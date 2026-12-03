import { createTransferOccurrence } from '../../src/data/tasks/transfer-occurrence';
import type { Task } from '../../src/domain/routine/types';
import { makeInstance, makeOccurrence, makeTask } from '../support/fixtures';
import { makeTransferFakes } from './support/transfer-occurrence-fakes';
import { NOW } from './support/fixed-clock';

const DAY = '2026-03-10';
const TOMORROW = '2026-03-11';

type ArrangeOptions = { task?: Task; kind?: 'regular' | 'carry' };

function arrange(options: ArrangeOptions = {}) {
  const task =
    options.task ?? makeTask({ id: 'task-1', routineId: 'routine-1' });
  const occurrence = makeOccurrence({
    id: 'o1',
    taskId: 'task-1',
    routineInstanceId: 'i1',
    scheduledDate: DAY,
    originDate: '2026-03-08',
    kind: options.kind ?? 'regular',
  });
  const instances = [
    makeInstance({ id: 'i1', localDate: DAY, plannedStart: 480 }),
    makeInstance({
      id: 't1',
      localDate: TOMORROW,
      plannedStart: 480,
      routineId: 'routine-1',
    }),
  ];
  return makeTransferFakes({ occurrence, tasks: [task], instances });
}

function request() {
  return {
    occurrenceId: 'o1',
    currentInstanceId: 'i1',
    option: 'tomorrow' as const,
    day: DAY,
  };
}

describe('transferOccurrence (adiar para amanhã)', () => {
  it('deve inserir carry e postponar quando a ocorrência é regular', async () => {
    const { deps, log } = arrange();

    const result = await createTransferOccurrence(deps).transfer(request());

    expect(result).toEqual({
      ok: true,
      value: {
        plan: { action: 'postpone', scheduledDate: TOMORROW },
        nextInstanceId: null,
      },
    });
    expect(log.materialized).toEqual([TOMORROW]);
    expect(log.inserted).toHaveLength(1);
    expect(log.inserted[0]).toMatchObject({
      taskId: 'task-1',
      routineInstanceId: 't1',
      scheduledDate: TOMORROW,
      originDate: '2026-03-08',
      kind: 'carry',
      status: 'pending',
      carriedFromId: 'o1',
      createdAt: NOW,
      updatedAt: NOW,
    });
    expect(log.status).toEqual([{ id: 'o1', status: 'postponed', now: NOW }]);
  });

  it('deve mover a mesma linha quando a ocorrência já é carry', async () => {
    const { deps, log } = arrange({ kind: 'carry' });

    await createTransferOccurrence(deps).transfer(request());

    expect(log.rescheduled).toEqual([
      { id: 'o1', scheduledDate: TOMORROW, now: NOW },
    ]);
    expect(log.moved).toEqual([{ id: 'o1', instanceId: 't1', now: NOW }]);
    expect(log.status).toEqual([{ id: 'o1', status: 'postponed', now: NOW }]);
    expect(log.inserted).toEqual([]);
  });

  it('deve inserir carry sem rotina quando a task não tem rotina', async () => {
    const task = makeTask({ id: 'task-1', routineId: null });
    const { deps, log } = arrange({ task });

    await createTransferOccurrence(deps).transfer(request());

    expect(log.inserted).toHaveLength(1);
    expect(log.inserted[0]).toMatchObject({
      routineInstanceId: null,
      kind: 'carry',
      scheduledDate: TOMORROW,
    });
  });
});
