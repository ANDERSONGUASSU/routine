import type { Migration } from './types';

export const migration: Migration = {
  version: 1,
  name: 'core',
  statements: [
    'PRAGMA journal_mode = WAL;',
    'PRAGMA foreign_keys = ON;',
    `CREATE TABLE settings (
      key         TEXT PRIMARY KEY,
      value       TEXT NOT NULL,
      updated_at  INTEGER NOT NULL
    );`,
    `CREATE TABLE task_lists (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      color       TEXT,
      icon        TEXT,
      position    INTEGER NOT NULL DEFAULT 0,
      created_at  INTEGER NOT NULL,
      updated_at  INTEGER NOT NULL,
      deleted_at  INTEGER
    );`,
    `CREATE TABLE routines (
      id            TEXT PRIMARY KEY,
      name          TEXT NOT NULL,
      start_min     INTEGER NOT NULL CHECK (start_min BETWEEN 0 AND 1439),
      end_min       INTEGER NOT NULL CHECK (end_min BETWEEN 0 AND 1439),
      enabled       INTEGER NOT NULL DEFAULT 1,
      color         TEXT,
      icon          TEXT,
      position      INTEGER NOT NULL DEFAULT 0,
      block_policy  TEXT NOT NULL DEFAULT 'inherit',
      created_at    INTEGER NOT NULL,
      updated_at    INTEGER NOT NULL,
      deleted_at    INTEGER
    );`,
    `CREATE TABLE tasks (
      id                TEXT PRIMARY KEY,
      routine_id        TEXT REFERENCES routines(id),
      list_id           TEXT REFERENCES task_lists(id),
      title             TEXT NOT NULL,
      description       TEXT,
      priority          INTEGER NOT NULL DEFAULT 2,
      category          TEXT,
      color             TEXT,
      icon              TEXT,
      estimated_min     INTEGER,
      is_required       INTEGER NOT NULL DEFAULT 1,
      carry_over_policy TEXT NOT NULL DEFAULT 'missed',
      rrule             TEXT,
      dtstart           TEXT NOT NULL,
      due_time_min      INTEGER,
      reminder_offsets  TEXT NOT NULL DEFAULT '[]',
      position          INTEGER NOT NULL DEFAULT 0,
      created_at        INTEGER NOT NULL,
      updated_at        INTEGER NOT NULL,
      deleted_at        INTEGER,
      archived_at       INTEGER
    );`,
  ],
};
