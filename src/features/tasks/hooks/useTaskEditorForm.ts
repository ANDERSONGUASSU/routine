import { useEffect, useMemo, useState } from 'react';
import type { DataLayer } from '../../../data/data-layer';
import type { Task } from '../../../domain/routine/types';
import { checkTaskForm } from '../lib/task-validation';
import { emptyForm, formFromTask } from '../lib/task-form';
import type { TaskFormState } from '../tasks.types';

export function useTaskEditorForm(task: Task | null, layer: DataLayer | null) {
  const [form, setForm] = useState<TaskFormState>(() =>
    task ? formFromTask(task) : emptyForm(),
  );
  const [touched, setTouched] = useState(false);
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
  return { form, touched, check, update, markTouched: () => setTouched(true) };
}
