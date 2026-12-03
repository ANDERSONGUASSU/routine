import type { TaskFormState } from '../tasks.types';

export interface TaskFormCheck {
  error: string | null;
  estimatedMin: number | null;
  dueTimeMin: number | null;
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

function validate(
  state: TaskFormState,
  estimatedMin: number | null,
  dueTimeMin: number | null,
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
  return null;
}

export function checkTaskForm(state: TaskFormState): TaskFormCheck {
  const estimatedMin = parseEstimated(state.estimated);
  const dueTimeMin = parseDueTime(state.dueTime);
  return {
    error: validate(state, estimatedMin, dueTimeMin),
    estimatedMin,
    dueTimeMin,
  };
}
