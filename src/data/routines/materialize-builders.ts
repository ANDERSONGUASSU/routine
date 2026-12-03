import { addLocalDays, startOfLocalDate } from '../../core/dates';
import { occursOn, parseRrule } from '../../domain/recurrence/rrule';
import type { IdGenerator } from '../../core/ids';
import type {
  Routine,
  RoutineInstance,
  Task,
  TaskOccurrence,
} from '../../domain/routine/types';

function plannedEnd(routine: Routine, day: string): number {
  const base =
    routine.endMin <= routine.startMin
      ? startOfLocalDate(addLocalDays(day, 1))
      : startOfLocalDate(day);
  return base + routine.endMin * 60000;
}

export function buildInstance(
  routine: Routine,
  day: string,
  now: number,
  ids: IdGenerator,
): RoutineInstance {
  return {
    id: ids.next('ri'),
    routineId: routine.id,
    localDate: day,
    plannedStart: startOfLocalDate(day) + routine.startMin * 60000,
    plannedEnd: plannedEnd(routine, day),
    state: 'waiting',
    startedAt: null,
    endedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}

export function isDue(task: Task, day: string): boolean {
  if (task.rrule === null) {
    return task.dtstart === day;
  }
  const parsed = parseRrule(task.rrule);
  if (!parsed.ok) {
    return false;
  }
  return occursOn(parsed.value, task.dtstart, day);
}

export function buildOccurrence(
  task: Task,
  day: string,
  instanceId: string | null,
  now: number,
  ids: IdGenerator,
): TaskOccurrence {
  return {
    id: ids.next('occ'),
    taskId: task.id,
    routineInstanceId: instanceId,
    scheduledDate: day,
    originDate: day,
    kind: 'regular',
    scheduledAt:
      task.dueTimeMin === null
        ? null
        : startOfLocalDate(day) + task.dueTimeMin * 60000,
    status: 'pending',
    completedAt: null,
    carriedFromId: null,
    transferredToId: null,
    transferredFromId: null,
    notes: null,
    createdAt: now,
    updatedAt: now,
  };
}
