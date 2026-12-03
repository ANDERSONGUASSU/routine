import type { Routine, RoutineBlockPolicy } from '../../domain/routine/types';
import type { SqlRow, SqlValue } from '../sqlite/driver';
import {
  booleanValue,
  integerValue,
  nullableIntegerValue,
  nullableTextValue,
  textValue,
  toSqlValue,
} from '../sqlite/values';

function blockPolicy(value: string): RoutineBlockPolicy {
  return value === 'always' || value === 'never' ? value : 'inherit';
}

export function rowToRoutine(row: SqlRow): Routine {
  return {
    id: textValue(row, 'id'),
    name: textValue(row, 'name'),
    startMin: integerValue(row, 'start_min'),
    endMin: integerValue(row, 'end_min'),
    enabled: booleanValue(row, 'enabled'),
    color: nullableTextValue(row, 'color'),
    icon: nullableTextValue(row, 'icon'),
    position: integerValue(row, 'position'),
    blockPolicy: blockPolicy(textValue(row, 'block_policy')),
    createdAt: integerValue(row, 'created_at'),
    updatedAt: integerValue(row, 'updated_at'),
    deletedAt: nullableIntegerValue(row, 'deleted_at'),
  };
}

export function routineValues(routine: Routine): SqlValue[] {
  return [
    routine.id,
    routine.name,
    routine.startMin,
    routine.endMin,
    toSqlValue(routine.enabled),
    routine.color,
    routine.icon,
    routine.position,
    routine.blockPolicy,
    routine.createdAt,
    routine.updatedAt,
    routine.deletedAt,
  ];
}

export function routineUpdateValues(routine: Routine): SqlValue[] {
  return [
    routine.name,
    routine.startMin,
    routine.endMin,
    toSqlValue(routine.enabled),
    routine.color,
    routine.icon,
    routine.position,
    routine.blockPolicy,
    routine.updatedAt,
    routine.deletedAt,
    routine.id,
  ];
}
