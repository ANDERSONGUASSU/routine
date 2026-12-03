import type { RoutineInstance } from './types';

function isAfter(
  candidate: RoutineInstance,
  current: RoutineInstance,
): boolean {
  if (candidate.localDate !== current.localDate) {
    return false;
  }
  if (candidate.plannedStart !== current.plannedStart) {
    return candidate.plannedStart > current.plannedStart;
  }
  return candidate.id > current.id;
}

function isBefore(a: RoutineInstance, b: RoutineInstance): boolean {
  if (a.plannedStart !== b.plannedStart) {
    return a.plannedStart < b.plannedStart;
  }
  return a.id < b.id;
}

export function pickNextRoutine(
  instances: RoutineInstance[],
  current: RoutineInstance,
): RoutineInstance | null {
  let next: RoutineInstance | null = null;
  for (const candidate of instances) {
    if (!isAfter(candidate, current)) {
      continue;
    }
    if (next === null || isBefore(candidate, next)) {
      next = candidate;
    }
  }
  return next;
}
