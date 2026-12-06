import type { DataLayer } from '../../src/data/data-layer';
import { applyValues, buildTask } from '../../src/features/tasks/lib/task-crud';
import type { TaskFormValues } from '../../src/features/tasks/tasks.types';
import { makeTask, NOW } from '../support/fixtures';

const layer = {
  clock: { now: () => NOW },
  ids: { next: () => 'task-new' },
} as unknown as DataLayer;

const values: TaskFormValues = {
  title: 'Tarefa',
  description: '',
  priority: 2,
  estimatedMin: null,
  dueTimeMin: null,
  reminderOffsets: [15, 5],
  isRequired: false,
  recurrence: 'none',
  carryOver: 'missed',
  subtasks: '',
};

describe('persistência de lembretes', () => {
  it('deve gravar os lembretes ao criar a tarefa', () => {
    const task = buildTask(values, {
      layer,
      routineId: 'routine-1',
      position: 10,
    });
    expect(task.reminderOffsets).toEqual([15, 5]);
  });

  it('deve atualizar os lembretes ao editar a tarefa', () => {
    const updated = applyValues(
      makeTask({ reminderOffsets: [30] }),
      values,
      layer,
    );
    expect(updated.reminderOffsets).toEqual([15, 5]);
    expect(updated.updatedAt).toBe(NOW);
  });

  it('não deve compartilhar o array com os valores do formulário', () => {
    const task = buildTask(values, {
      layer,
      routineId: 'routine-1',
      position: 10,
    });
    expect(task.reminderOffsets).not.toBe(values.reminderOffsets);
  });
});
