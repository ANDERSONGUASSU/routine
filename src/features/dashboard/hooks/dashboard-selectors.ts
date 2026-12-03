import type { RoutineInstance } from '../../../domain/routine/types';

export function pickCurrent(
  instances: RoutineInstance[],
  now: number,
): RoutineInstance | null {
  const active = instances
    .filter(item => item.plannedStart <= now && now < item.plannedEnd)
    .sort((a, b) => a.plannedStart - b.plannedStart);
  return active[0] ?? null;
}

export function pickNext(
  instances: RoutineInstance[],
  now: number,
): RoutineInstance | null {
  const upcoming = instances
    .filter(item => item.plannedStart > now)
    .sort((a, b) => a.plannedStart - b.plannedStart);
  return upcoming[0] ?? null;
}

export function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Falha ao carregar o dia.';
}
