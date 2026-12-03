import type {
  RoutineInstance,
  RoutineInstanceState,
} from '../../domain/routine/types';
import type { SqlRow, SqlValue } from '../sqlite/driver';
import {
  integerValue,
  nullableIntegerValue,
  textValue,
} from '../sqlite/values';

function instanceState(value: string): RoutineInstanceState {
  switch (value) {
    case 'running':
    case 'completed':
    case 'closed_pending':
    case 'skipped':
      return value;
    default:
      return 'waiting';
  }
}

export function rowToInstance(row: SqlRow): RoutineInstance {
  return {
    id: textValue(row, 'id'),
    routineId: textValue(row, 'routine_id'),
    localDate: textValue(row, 'local_date'),
    plannedStart: integerValue(row, 'planned_start'),
    plannedEnd: integerValue(row, 'planned_end'),
    state: instanceState(textValue(row, 'state')),
    startedAt: nullableIntegerValue(row, 'started_at'),
    endedAt: nullableIntegerValue(row, 'ended_at'),
    createdAt: integerValue(row, 'created_at'),
    updatedAt: integerValue(row, 'updated_at'),
  };
}

export function instanceValues(instance: RoutineInstance): SqlValue[] {
  return [
    instance.id,
    instance.routineId,
    instance.localDate,
    instance.plannedStart,
    instance.plannedEnd,
    instance.state,
    instance.startedAt,
    instance.endedAt,
    instance.createdAt,
    instance.updatedAt,
  ];
}
