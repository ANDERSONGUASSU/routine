import type { Migration } from './types';

export const migration: Migration = {
  version: 3,
  name: 'misc',
  statements: [
    `CREATE TABLE checklist_items (
      id            TEXT PRIMARY KEY,
      occurrence_id TEXT NOT NULL REFERENCES task_occurrences(id) ON DELETE CASCADE,
      title         TEXT NOT NULL,
      done          INTEGER NOT NULL DEFAULT 0,
      position      INTEGER NOT NULL DEFAULT 0,
      created_at    INTEGER NOT NULL
    );`,
    `CREATE TABLE blocked_apps (
      package     TEXT PRIMARY KEY,
      label       TEXT NOT NULL,
      enabled     INTEGER NOT NULL DEFAULT 1,
      scope       TEXT NOT NULL DEFAULT 'all',
      created_at  INTEGER NOT NULL
    );`,
    `CREATE TABLE block_events (
      id                  TEXT PRIMARY KEY,
      package             TEXT NOT NULL,
      routine_instance_id TEXT,
      type                TEXT NOT NULL,
      reason              TEXT,
      created_at          INTEGER NOT NULL
    );`,
    'CREATE INDEX idx_block_events_created ON block_events(created_at);',
  ],
};
