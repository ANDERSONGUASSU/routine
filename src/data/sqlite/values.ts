import type { SqlRow, SqlValue } from './driver';

export function textValue(row: SqlRow, key: string): string {
  const value = row[key];
  if (typeof value === 'string') {
    return value;
  }
  return value === null || value === undefined ? '' : String(value);
}

export function nullableTextValue(row: SqlRow, key: string): string | null {
  const value = row[key];
  return value === null || value === undefined ? null : String(value);
}

export function integerValue(row: SqlRow, key: string): number {
  const value = row[key];
  return typeof value === 'number' ? value : Number(value ?? 0);
}

export function nullableIntegerValue(row: SqlRow, key: string): number | null {
  const value = row[key];
  if (value === null || value === undefined) {
    return null;
  }
  return typeof value === 'number' ? value : Number(value);
}

export function booleanValue(row: SqlRow, key: string): boolean {
  const value = row[key];
  return value === 1 || value === '1';
}

export function toSqlValue(value: string | number | boolean | null): SqlValue {
  if (typeof value === 'boolean') {
    return value ? 1 : 0;
  }
  return value;
}
