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
  ];
  return makeTransferFakes({
    occurrence,
    tasks: [makeTask({ id: 'task-1' })],
    instances,
  });
}

describe('transferOccurrence (encerrar sem mover)', () => {
  it('deve marcar skipped quando option é ignore', async () => {
    const { deps, log, occurrence } = arrange();

    const result = await createTransferOccurrence(deps).transfer({
      occurrenceId: 'o1',
      currentInstanceId: 'i1',
      option: 'ignore',
      day: DAY,
    });

    expect(result.ok).toBe(true);
    expect(log.status).toEqual([{ id: 'o1', status: 'skipped', now: NOW }]);
    expect(log.moved).toEqual([]);
    expect(log.inserted).toEqual([]);
    expect(occurrence?.status).toBe('skipped');
  });

  it('deve marcar missed quando option é mark_missed', async () => {
    const { deps, log, occurrence } = arrange();

    const result = await createTransferOccurrence(deps).transfer({
      occurrenceId: 'o1',
      currentInstanceId: 'i1',
      option: 'mark_missed',
      day: DAY,
    });

    expect(result.ok).toBe(true);
    expect(log.status).toEqual([{ id: 'o1', status: 'missed', now: NOW }]);
    expect(log.moved).toEqual([]);
    expect(log.inserted).toEqual([]);
    expect(occurrence?.status).toBe('missed');
  });
});
