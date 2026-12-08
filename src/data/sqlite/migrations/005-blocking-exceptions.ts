import type { Migration } from './types';

export const migration: Migration = {
  version: 5,
  name: 'blocking-exceptions',
  statements: [
    `CREATE TABLE blocking_exceptions (
      package    TEXT PRIMARY KEY,
      created_at INTEGER NOT NULL
    );`,
  ],
};
