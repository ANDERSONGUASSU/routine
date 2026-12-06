import type { TaskFormState } from '../tasks.types';
import { MAX_REMINDER_MIN, MAX_REMINDERS } from './task-reminders';

export interface TaskFormCheck {
  error: string | null;
  estimatedMin: number | null;
  dueTimeMin: number | null;
  reminderOffsets: number[];
}

const DUE_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

function parseEstimated(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const minutes = Number(trimmed);
  return minutes >= 1 && minutes <= 1440 ? minutes : null;
}

function parseDueTime(value: string): number | null {
  const match = DUE_PATTERN.exec(value.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function checkReminders(values: number[]): {
  offsets: number[];
  error: string | null;
} {
  const valid = values.every(
    value => Number.isInteger(value) && value >= 0 && value <= MAX_REMINDER_MIN,
  );
  if (!valid) return { offsets: [], error: 'Lembrete inválido.' };
  const offsets = [...new Set(values)].sort((a, b) => a - b);
  if (offsets.length > MAX_REMINDERS) {
    return { offsets: [], error: 'Máximo de 3 lembretes por tarefa.' };
  }
  return { offsets, error: null };
}

function validate(
  state: TaskFormState,
  estimatedMin: number | null,
  dueTimeMin: number | null,
  reminderError: string | null,
): string | null {
  if (state.title.trim().length === 0) {
    return 'Informe um título para a tarefa.';
  }
  if (state.estimated.trim() !== '' && estimatedMin === null) {
    return 'Duração inválida. Use minutos (1–1440).';
  }
  if (state.dueTime.trim() !== '' && dueTimeMin === null) {
    return 'Horário inválido. Use HH:mm.';
  }
  return reminderError;
}

export function checkTaskForm(state: TaskFormState): TaskFormCheck {
  const estimatedMin = parseEstimated(state.estimated);
  const dueTimeMin = parseDueTime(state.dueTime);
  const reminders = checkReminders(state.reminderOffsets);
  return {
    error: validate(state, estimatedMin, dueTimeMin, reminders.error),
    estimatedMin,
    dueTimeMin,
    reminderOffsets: reminders.offsets,
  };
}
