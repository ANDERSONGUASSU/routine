import type { Routine } from '../../../domain/routine/types';
import { hasOverlap, parseTime } from './window';

export interface RoutineFormDraft {
  name: string;
  start: string;
  end: string;
}

export interface RoutineFormCheck {
  startMin: number | null;
  endMin: number | null;
  error: string | null;
}

export function checkRoutineForm(draft: RoutineFormDraft): RoutineFormCheck {
  const startMin = parseTime(draft.start);
  const endMin = parseTime(draft.end);
  return { startMin, endMin, error: validate(draft.name, startMin, endMin) };
}

function validate(
  name: string,
  startMin: number | null,
  endMin: number | null,
): string | null {
  if (name.trim().length === 0) return 'Informe um nome para a rotina.';
  if (startMin === null) return 'Horário de início inválido. Use HH:mm.';
  if (endMin === null) return 'Horário de fim inválido. Use HH:mm.';
  if (startMin === endMin) return 'O início e o fim devem ser diferentes.';
  return null;
}

export function overlapsExisting(
  check: RoutineFormCheck,
  routines: Routine[],
): boolean {
  if (check.startMin === null || check.endMin === null) return false;
  return hasOverlap(
    {
      id: 'draft',
      enabled: true,
      startMin: check.startMin,
      endMin: check.endMin,
    },
    routines,
  );
}
