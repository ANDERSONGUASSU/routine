import { createTransferOccurrence } from '../../src/data/tasks/transfer-occurrence';
import { makeInstance, makeOccurrence, makeTask } from '../support/fixtures';
import { makeTransferFakes } from './support/transfer-occurrence-fakes';
import { NOW } from './support/fixed-clock';

const DAY = '2026-03-10';

function arrange() {
  const occurrence = makeOccurrence({
    id: 'o1',
    taskId: 'task-1',
    routineInstanceId: 'i1',
    scheduledDate: DAY,
  });
  const instances = [
    makeInstance({ id: 'i1', localDate: DAY, plannedStart: 480 }),
    makeInstance({ id: 'i2', localDate: DAY, plannedStart: 600 }),
    makeInstance({ id: 'i3', localDate: DAY, plannedStart: 720 }),
  ];
  return makeTransferFakes({
    occurrence,
    tasks: [makeTask({ id: 'task-1' })],
    instances,
  });
}

describe('transferOccurrence (mover de rotina)', () => {
  it('deve mover para a instância seguinte quando option é next_routine', async () => {
    const { deps, log, occurrence } = arrange();

    const result = await createTransferOccurrence(deps).transfer({
      occurrenceId: 'o1',
      currentInstanceId: 'i1',
      option: 'next_routine',
      day: DAY,
    });

    expect(result).toEqual({
      ok: true,
      value: {
        plan: { action: 'move', instanceId: 'i2' },
        nextInstanceId: 'i2',
      },
    });
    expect(log.moved).toEqual([{ id: 'o1', instanceId: 'i2', now: NOW }]);
    expect(occurrence?.routineInstanceId).toBe('i2');
    expect(occurrence?.status).toBe('pending');
    expect(log.inserted).toEqual([]);
  });

  it('deve mover para a instância escolhida quando option é choose_routine', async () => {
    const { deps, log, occurrence } = arrange();

    const result = await createTransferOccurrence(deps).transfer({
      occurrenceId: 'o1',
      currentInstanceId: 'i1',
      option: 'choose_routine',
      day: DAY,
      chosenInstanceId: 'i3',
    });

    expect(result).toEqual({
      ok: true,
      value: {
        plan: { action: 'move', instanceId: 'i3' },
        nextInstanceId: 'i2',
      },
    });
    expect(log.moved).toEqual([{ id: 'o1', instanceId: 'i3', now: NOW }]);
    expect(occurrence?.routineInstanceId).toBe('i3');
  });
});
