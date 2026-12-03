import { useEffect, useMemo, useState } from 'react';
import type { DataLayer } from '../../../data/data-layer';
import type { Routine, Task } from '../../../domain/routine/types';
import { applyValues, buildTask, nextPosition } from '../lib/task-crud';
import { emptyForm, formFromTask, formToValues } from '../lib/task-form';
import { checkTaskForm } from '../lib/task-validation';
import type { TaskFormState } from '../tasks.types';
import type { TaskItem } from '../../../domain/routine/types';

function persistSubtasks(
  taskId: string,
  text: string,
  layer: NonNullable<DataLayer>,
): Promise<void> {
  const now = layer.clock.now();
  const items: TaskItem[] = text
    .split('\n')
    .map(title => title.trim())
    .filter(title => title.length > 0)
    .map((title, index) => ({
      id: layer.ids.next('task_item'),
      taskId,
      title,
      done: false,
      position: index * 10,
      createdAt: now,
      updatedAt: now,
    }));
  return layer.repositories.taskItems.replaceTaskItems(taskId, items);
}

export interface TaskEditorState {
  form: TaskFormState;
  error: string | null;
  saveError: string | null;
  saving: boolean;
  canSave: boolean;
  update: (patch: Partial<TaskFormState>) => void;
  submit: () => Promise<void>;
}

export function useTaskEditor(
  routine: Routine,
  task: Task | null,
  layer: DataLayer | null,
  onSaved: () => void,
): TaskEditorState {
  const [form, setForm] = useState<TaskFormState>(() =>
    task ? formFromTask(task) : emptyForm(),
  );
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  useEffect(() => {
    if (!task || !layer) return;
    void layer.repositories.taskItems.listTaskItems(task.id).then(items => {
      setForm(current => ({
        ...current,
        subtasks: items.map(item => item.title).join('\n'),
      }));
    });
  }, [task, layer]);
  const check = useMemo(() => checkTaskForm(form), [form]);

  const update = (patch: Partial<TaskFormState>) => {
    setTouched(true);
    setForm(current => {
      const next = { ...current, ...patch };
      return next.recurrence === 'none'
        ? { ...next, carryOver: 'missed' }
        : next;
    });
  };

  const persist = async () => {
    if (!layer) return;
    const values = formToValues(form, check);
    if (task) {
      await layer.repositories.tasks.updateTask(
        applyValues(task, values, layer),
      );
      await persistSubtasks(task.id, values.subtasks, layer);
      return;
    }
    const tasks = await layer.repositories.tasks.listTasksByRoutine(routine.id);
    const created = buildTask(values, {
      layer,
      routineId: routine.id,
      position: nextPosition(tasks),
    });
    await layer.repositories.tasks.insertTask(created);
    await persistSubtasks(created.id, values.subtasks, layer);
  };

  const submit = async () => {
    setTouched(true);
    if (!layer) {
      setSaveError('Banco de dados indisponível.');
      return;
    }
    if (check.error !== null) return;
    setSaving(true);
    setSaveError(null);
    try {
      await persist();
      onSaved();
    } catch {
      setSaveError('Não foi possível salvar. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  return {
    form,
    error: touched ? check.error : null,
    saveError,
    saving,
    canSave: check.error === null && !saving,
    update,
    submit,
  };
}
