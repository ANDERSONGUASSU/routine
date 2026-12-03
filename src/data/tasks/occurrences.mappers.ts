import type {
  OccurrenceKind,
  OccurrenceStatus,
  TaskOccurrence,
} from '../../domain/routine/types';
import type { SqlRow, SqlValue } from '../sqlite/driver';
import {
  booleanValue,
  integerValue,
  nullableIntegerValue,
  nullableTextValue,
  textValue,
} from '../sqlite/values';

export interface TaskOccurrenceWithTask extends TaskOccurrence {
  title: string;
  isRequired: boolean;
}

function kind(value: string): OccurrenceKind {
  return value === 'carry' ? 'carry' : 'regular';
}

function status(value: string): OccurrenceStatus {
  switch (value) {
    case 'done':
    case 'skipped':
    case 'missed':
    case 'transferred':
    case 'postponed':
      return value;
    default:
      return 'pending';
  }
}

export function rowToOccurrence(row: SqlRow): TaskOccurrence {
  return {
    id: textValue(row, 'id'),
    taskId: textValue(row, 'task_id'),
    routineInstanceId: nullableTextValue(row, 'routine_instance_id'),
    scheduledDate: textValue(row, 'scheduled_date'),
    originDate: textValue(row, 'origin_date'),
    kind: kind(textValue(row, 'kind')),
    scheduledAt: nullableIntegerValue(row, 'scheduled_at'),
    status: status(textValue(row, 'status')),
    completedAt: nullableIntegerValue(row, 'completed_at'),
    carriedFromId: nullableTextValue(row, 'carried_from_id'),
    transferredToId: nullableTextValue(row, 'transferred_to_id'),
    transferredFromId: nullableTextValue(row, 'transferred_from_id'),
    notes: nullableTextValue(row, 'notes'),
    createdAt: integerValue(row, 'created_at'),
    updatedAt: integerValue(row, 'updated_at'),
  };
}

export function rowToOccurrenceWithTask(row: SqlRow): TaskOccurrenceWithTask {
  return {
    ...rowToOccurrence(row),
    title: textValue(row, 'task_title'),
    isRequired: booleanValue(row, 'task_is_required'),
  };
}

export function occurrenceValues(occurrence: TaskOccurrence): SqlValue[] {
  return [
    occurrence.id,
    occurrence.taskId,
    occurrence.routineInstanceId,
    occurrence.scheduledDate,
    occurrence.originDate,
    occurrence.kind,
    occurrence.scheduledAt,
    occurrence.status,
    occurrence.completedAt,
    occurrence.carriedFromId,
    occurrence.transferredToId,
    occurrence.transferredFromId,
    occurrence.notes,
    occurrence.createdAt,
    occurrence.updatedAt,
  ];
}
