import type { DataLayer } from '../../../data/data-layer';
import type { Routine, Task } from '../../../domain/routine/types';
import type { TaskFormState } from '../tasks.types';
import { useTaskEditorForm } from './useTaskEditorForm';
import { useTaskEditorSubmit } from './useTaskEditorSubmit';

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
  const editor = useTaskEditorForm(task, layer);
  const save = useTaskEditorSubmit(
    routine,
    task,
    layer,
    editor.form,
    editor.check,
    editor.markTouched,
    onSaved,
  );
  return {
    form: editor.form,
    error: editor.touched ? editor.check.error : null,
    saveError: save.saveError,
    saving: save.saving,
    canSave: editor.check.error === null && !save.saving,
    update: editor.update,
    submit: save.submit,
  };
}
