import {
  emptyForm,
  formFromTask,
  formToValues,
} from '../../src/features/tasks/lib/task-form';
import { checkTaskForm } from '../../src/features/tasks/lib/task-validation';
import type { TaskFormState } from '../../src/features/tasks/tasks.types';
import { makeTask } from '../support/fixtures';

function formWith(reminderOffsets: number[]): TaskFormState {
  return { ...emptyForm(), title: 'Tarefa', reminderOffsets };
}

describe('lembretes de tarefa', () => {
  it('deve sugerir 10 min ao abrir uma tarefa nova', () => {
    expect(emptyForm().reminderOffsets).toEqual([10]);
  });

  it('deve aceitar até 3 lembretes únicos', () => {
    const check = checkTaskForm(formWith([0, 10, 1440]));
    expect(check.error).toBeNull();
    expect(check.reminderOffsets).toEqual([0, 10, 1440]);
  });

  it('deve reprovar mais de 3 lembretes', () => {
    const check = checkTaskForm(formWith([0, 5, 10, 15]));
    expect(check.error).toBe('Máximo de 3 lembretes por tarefa.');
  });

  it('deve remover duplicados e ordenar', () => {
    const check = checkTaskForm(formWith([30, 10, 30, 5]));
    expect(check.error).toBeNull();
    expect(check.reminderOffsets).toEqual([5, 10, 30]);
  });

  it.each([-1, 1441, 1.5])('deve reprovar o lembrete inválido %p', value => {
    const check = checkTaskForm(formWith([value]));
    expect(check.error).toBe('Lembrete inválido.');
  });

  it('deve aceitar os limites 0 e 1440', () => {
    const check = checkTaskForm(formWith([0, 1440]));
    expect(check.error).toBeNull();
    expect(check.reminderOffsets).toEqual([0, 1440]);
  });

  it('deve copiar os lembretes da tarefa para o formulário', () => {
    const form = formFromTask(makeTask({ reminderOffsets: [5, 15] }));
    expect(form.reminderOffsets).toEqual([5, 15]);
  });

  it('deve levar os lembretes normalizados para os valores', () => {
    const state = formWith([30, 5, 5]);
    const values = formToValues(state, checkTaskForm(state));
    expect(values.reminderOffsets).toEqual([5, 30]);
  });
});
