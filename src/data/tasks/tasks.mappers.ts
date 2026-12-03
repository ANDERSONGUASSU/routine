import type { CarryOverPolicy, Task } from '../../domain/routine/types';
import type { SqlRow, SqlValue } from '../sqlite/driver';
import {
  booleanValue,
  integerValue,
  nullableIntegerValue,
  nullableTextValue,
  textValue,
  toSqlValue,
} from '../sqlite/values';

function carryPolicy(value: string): CarryOverPolicy {
  return value === 'accumulate' ? 'accumulate' : 'missed';
}

export function parseReminderOffsets(value: string): number[] {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is number => typeof item === 'number')
      : [];
  } catch {
    return [];
  }
}

export function rowToTask(row: SqlRow): Task {
  return {
    id: textValue(row, 'id'),
    routineId: nullableTextValue(row, 'routine_id'),
    listId: nullableTextValue(row, 'list_id'),
    title: textValue(row, 'title'),
    description: nullableTextValue(row, 'description'),
    priority: integerValue(row, 'priority'),
    category: nullableTextValue(row, 'category'),
    color: nullableTextValue(row, 'color'),
    icon: nullableTextValue(row, 'icon'),
    estimatedMin: nullableIntegerValue(row, 'estimated_min'),
    isRequired: booleanValue(row, 'is_required'),
    carryOverPolicy: carryPolicy(textValue(row, 'carry_over_policy')),
    rrule: nullableTextValue(row, 'rrule'),
    dtstart: textValue(row, 'dtstart'),
    dueTimeMin: nullableIntegerValue(row, 'due_time_min'),
    reminderOffsets: parseReminderOffsets(textValue(row, 'reminder_offsets')),
    position: integerValue(row, 'position'),
    createdAt: integerValue(row, 'created_at'),
    updatedAt: integerValue(row, 'updated_at'),
    deletedAt: nullableIntegerValue(row, 'deleted_at'),
    archivedAt: nullableIntegerValue(row, 'archived_at'),
  };
}

function editableValues(task: Task): SqlValue[] {
  return [
    task.routineId,
    task.listId,
    task.title,
    task.description,
    task.priority,
    task.category,
    task.color,
    task.icon,
    task.estimatedMin,
    toSqlValue(task.isRequired),
    task.carryOverPolicy,
    task.rrule,
    task.dtstart,
    task.dueTimeMin,
    JSON.stringify(task.reminderOffsets),
    task.position,
  ];
}

export function taskValues(task: Task): SqlValue[] {
  return [
    task.id,
    ...editableValues(task),
    task.createdAt,
    task.updatedAt,
    task.deletedAt,
    task.archivedAt,
  ];
}

export function taskUpdateValues(task: Task): SqlValue[] {
  return [
    ...editableValues(task),
    task.updatedAt,
    task.deletedAt,
    task.archivedAt,
    task.id,
  ];
}
