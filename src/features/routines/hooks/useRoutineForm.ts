import { useMemo, useState } from 'react';
import type { Routine } from '../../../domain/routine/types';
import {
  buildFormValues,
  formFromPreset,
  INITIAL_FORM,
  type RoutineFormState,
} from '../lib/form-state';
import type { RoutinePreset } from '../lib/presets';
import { checkRoutineForm, overlapsExisting } from '../lib/validation';
import type { RoutineFormValues } from '../routines.types';

interface UseRoutineFormResult {
  name: string;
  start: string;
  end: string;
  error: string | null;
  saveError: string | null;
  overlap: boolean;
  saving: boolean;
  canSave: boolean;
  setName: (value: string) => void;
  setStart: (value: string) => void;
  setEnd: (value: string) => void;
  applyPreset: (preset: RoutinePreset) => void;
  submit: () => Promise<void>;
}

export function useRoutineForm(
  routines: Routine[],
  onSave: (values: RoutineFormValues) => Promise<void>,
): UseRoutineFormResult {
  const [form, setForm] = useState<RoutineFormState>(INITIAL_FORM);
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const check = useMemo(() => checkRoutineForm(form), [form]);
  const overlap = useMemo(
    () => overlapsExisting(check, routines),
    [check, routines],
  );

  const update = (patch: Partial<RoutineFormState>) => {
    setTouched(true);
    setForm(current => ({ ...current, ...patch }));
  };

  const applyPreset = (preset: RoutinePreset) => {
    setTouched(true);
    setForm(formFromPreset(preset));
  };

  const submit = async () => {
    setTouched(true);
    const values = buildFormValues(form, check);
    if (values === null || check.error !== null) return;
    setSaving(true);
    setSaveError(null);
    try {
      await onSave(values);
    } catch {
      setSaveError('Não foi possível salvar. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  return {
    name: form.name,
    start: form.start,
    end: form.end,
    error: touched ? check.error : null,
    saveError,
    overlap,
    saving,
    canSave: check.error === null && !saving,
    setName: (name: string) => update({ name }),
    setStart: (start: string) => update({ start }),
    setEnd: (end: string) => update({ end }),
    applyPreset,
    submit,
  };
}
