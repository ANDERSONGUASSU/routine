import type { RecurrenceRule } from '../../../src/domain/recurrence/rrule';
import type { Task } from '../../../src/domain/routine/types';

export function rule(overrides: Partial<RecurrenceRule> = {}): RecurrenceRule {
  return {
    freq: 'DAILY',
    interval: 1,
    byDay: [],
    byMonthDay: [],
    count: null,
    until: null,
    ...overrides,
  };
}

export function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 'task-1',
    routineId: 'routine-1',
    listId: null,
    title: 'Tarefa',
    description: null,
    priority: 0,
    category: null,
    color: null,
    icon: null,
    estimatedMin: null,
    isRequired: true,
    carryOverPolicy: 'missed',
    rrule: null,
    dtstart: '2026-03-10',
    dueTimeMin: null,
    reminderOffsets: [],
    position: 0,
    createdAt: 0,
    updatedAt: 0,
    deletedAt: null,
    archivedAt: null,
    ...overrides,
  };
}
