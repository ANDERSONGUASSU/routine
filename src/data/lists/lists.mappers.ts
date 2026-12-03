import type { TaskList } from '../../domain/routine/types';
import type { SqlRow, SqlValue } from '../sqlite/driver';
import {
  integerValue,
  nullableIntegerValue,
  nullableTextValue,
  textValue,
} from '../sqlite/values';

export function rowToList(row: SqlRow): TaskList {
  return {
    id: textValue(row, 'id'),
    name: textValue(row, 'name'),
    color: nullableTextValue(row, 'color'),
    icon: nullableTextValue(row, 'icon'),
    position: integerValue(row, 'position'),
    createdAt: integerValue(row, 'created_at'),
    updatedAt: integerValue(row, 'updated_at'),
    deletedAt: nullableIntegerValue(row, 'deleted_at'),
  };
}

export function listValues(list: TaskList): SqlValue[] {
  return [
    list.id,
    list.name,
    list.color,
    list.icon,
    list.position,
    list.createdAt,
    list.updatedAt,
    list.deletedAt,
  ];
}
