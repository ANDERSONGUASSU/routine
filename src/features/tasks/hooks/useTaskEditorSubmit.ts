import { useState } from 'react';
import type { DataLayer } from '../../../data/data-layer';
import type { Routine, Task } from '../../../domain/routine/types';
import { notificationService } from '../../notifications/service';
import { persistTask } from '../lib/task-editor-persistence';
import type { TaskFormCheck } from '../lib/task-validation';
import type { TaskFormState } from '../tasks.types';

export function useTaskEditorSubmit(
  routine: Routine,
  task: Task | null,
  layer: DataLayer | null,
  form: TaskFormState,
  check: TaskFormCheck,
  markTouched: () => void,
  onSaved: () => void,
) {
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const submit = async () => {
    markTouched();
    if (!layer) {
      setSaveError('Banco de dados indisponível.');
      return;
    }
    if (check.error !== null) return;
    setSaving(true);
    setSaveError(null);
    try {
      await persistTask(layer, routine, task, form, check);
      void notificationService.syncTaskReminders(layer);
      onSaved();
    } catch {
      setSaveError('Não foi possível salvar. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };
  return { saving, saveError, submit };
}
