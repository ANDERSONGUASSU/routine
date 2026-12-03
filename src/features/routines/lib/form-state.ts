import type { RoutinePreset } from './presets';
import type { RoutineFormValues } from '../routines.types';
import type { RoutineFormCheck } from './validation';
import { formatMinutes } from './window';

export interface RoutineFormState {
  name: string;
  start: string;
  end: string;
}

export const INITIAL_FORM: RoutineFormState = {
  name: '',
  start: '06:00',
  end: '08:00',
};

export function formFromPreset(preset: RoutinePreset): RoutineFormState {
  return {
    name: preset.name,
    start: formatMinutes(preset.startMin),
    end: formatMinutes(preset.endMin),
  };
}

export function buildFormValues(
  form: RoutineFormState,
  check: RoutineFormCheck,
): RoutineFormValues | null {
  if (check.startMin === null || check.endMin === null) return null;
  return {
    name: form.name.trim(),
    startMin: check.startMin,
    endMin: check.endMin,
  };
}
