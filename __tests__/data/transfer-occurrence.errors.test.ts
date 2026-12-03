import { createTransferOccurrence } from '../../src/data/tasks/transfer-occurrence';
import type { TaskOccurrence } from '../../src/domain/routine/types';
import { makeInstance, makeOccurrence, makeTask } from '../support/fixtures';
import { makeTransferFakes } from './support/transfer-occurrence-fakes';

const DAY = '2026-03-10';
const instances = [
  makeInstance({ id: 'i1', localDate: DAY, plannedStart: 480 }),
  makeInstance({ id: 'i2', localDate: DAY, plannedStart: 600 }),
];
const task = makeTask({ id: 'task-1' });

function regular(): TaskOccurrence {
  return makeOccurrence({
    id: 'o1',
    taskId: 'task-1',
    routineInstanceId: 'i1',
    scheduledDate: DAY,
  });
}

function arrange(occurrence: TaskOccurrence | null) {
  return makeTransferFakes({ occurrence, tasks: [task], instances });
}

describe('transferOccurrence (erros e sem efeito)', () => {
  it('deve retornar same_instance quando choose_routine escolhe a atual', async () => {
    const { deps, log } = arrange(regular());

    const result = await createTransferOccurrence(deps).transfer({
      occurrenceId: 'o1',
      currentInstanceId: 'i1',
      option: 'choose_routine',
      day: DAY,
      chosenInstanceId: 'i1',
    });

    expect(result).toEqual({ ok: false, error: 'same_instance' });
    expect(log.moved).toEqual([]);
    expect(log.status).toEqual([]);
    expect(log.inserted).toEqual([]);
  });

  it('deve retornar missing_instance quando choose_routine não recebe escolha', async () => {
    const { deps, log } = arrange(regular());

    const result = await createTransferOccurrence(deps).transfer({
      occurrenceId: 'o1',
      currentInstanceId: 'i1',
      option: 'choose_routine',
      day: DAY,
      chosenInstanceId: null,
    });

    expect(result).toEqual({ ok: false, error: 'missing_instance' });
    expect(log.moved).toEqual([]);
    expect(log.inserted).toEqual([]);
  });

  it('deve retornar occurrence_not_found quando a ocorrência não existe', async () => {
    const { deps, log } = arrange(null);

    const result = await createTransferOccurrence(deps).transfer({
      occurrenceId: 'missing',
      currentInstanceId: 'i1',
      option: 'tomorrow',
      day: DAY,
    });

    expect(result).toEqual({ ok: false, error: 'occurrence_not_found' });
    expect(log).toEqual({
      moved: [],
      rescheduled: [],
      status: [],
      inserted: [],
      materialized: [],
    });
  });

  it('deve retornar occurrence_done quando a ocorrência já foi concluída', async () => {
    const done = { ...regular(), status: 'done' as const };
    const { deps, log } = arrange(done);

    const result = await createTransferOccurrence(deps).transfer({
      occurrenceId: 'o1',
      currentInstanceId: 'i1',
      option: 'ignore',
      day: DAY,
    });

    expect(result).toEqual({ ok: false, error: 'occurrence_done' });
    expect(log.status).toEqual([]);
    expect(log.inserted).toEqual([]);
  });
});
