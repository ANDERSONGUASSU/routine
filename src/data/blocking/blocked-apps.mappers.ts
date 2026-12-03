import type { BlockedApp, BlockedAppScope } from '../../domain/routine/types';
import type { SqlRow, SqlValue } from '../sqlite/driver';
import {
  booleanValue,
  integerValue,
  textValue,
  toSqlValue,
} from '../sqlite/values';

function scope(value: string): BlockedAppScope {
  return value === 'routines' || value === 'schedule' ? value : 'all';
}

export function rowToBlockedApp(row: SqlRow): BlockedApp {
  return {
    packageName: textValue(row, 'package'),
    label: textValue(row, 'label'),
    enabled: booleanValue(row, 'enabled'),
    scope: scope(textValue(row, 'scope')),
    createdAt: integerValue(row, 'created_at'),
  };
}

export function blockedAppValues(app: BlockedApp): SqlValue[] {
  return [
    app.packageName,
    app.label,
    toSqlValue(app.enabled),
    app.scope,
    app.createdAt,
  ];
}
