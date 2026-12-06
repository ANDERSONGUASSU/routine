import { toLocalDate } from '../../../core/dates';
import type { DataLayer } from '../../../data/data-layer';
import type { Task } from '../../../domain/routine/types';
import type { TaskFormValues } from '../tasks.types';
import { buildRrule } from './task-recurrence';

export interface TaskBuildContext {
  layer: DataLayer;
  routineId: string;
  position: number;
}

function descriptionOf(value: string): string | null {
  return value.length > 0 ? value : null;
}

function withValues(task: Task, values: TaskFormValues, dtstart: string): Task {
  return {
    ...task,
    title: values.title,
    description: descriptionOf(values.description),
    priority: values.priority,
    estimatedMin: values.estimatedMin,
    isRequired: values.isRequired,
    carryOverPolicy: values.carryOver,
    rrule: buildRrule(values.recurrence, dtstart),
    dtstart,
    dueTimeMin: values.dueTimeMin,
    reminderOffsets: [...values.reminderOffsets],
  };
}

export function buildTask(values: TaskFormValues, ctx: TaskBuildContext): Task {
  const now = ctx.layer.clock.now();
  const dtstart = toLocalDate(now);
  const base: Task = {
    id: ctx.layer.ids.next('task'),
    routineId: ctx.routineId,
    listId: null,
    title: '',
    description: null,
    priority: 2,
    category: null,
    color: null,
    icon: null,
    estimatedMin: null,
    isRequired: false,
    carryOverPolicy: 'missed',
    rrule: null,
    dtstart,
    dueTimeMin: null,
    reminderOffsets: [],
    position: ctx.position,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    archivedAt: null,
  };
  return withValues(base, values, dtstart);
}

export function applyValues(
  task: Task,
  values: TaskFormValues,
  layer: DataLayer,
): Task {
  const now = layer.clock.now();
  const dtstart = toLocalDate(now);
  return { ...withValues(task, values, dtstart), updatedAt: now };
}

export function buildDuplicate(
  task: Task,
  layer: DataLayer,
  position: number,
): Task {
  const now = layer.clock.now();
  return {
    ...task,
    id: layer.ids.next('task'),
    title: `${task.title} (cópia)`,
    position,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    archivedAt: null,
  };
}

export function nextPosition(tasks: Task[]): number {
  return tasks.reduce((max, task) => Math.max(max, task.position), 0) + 10;
}
