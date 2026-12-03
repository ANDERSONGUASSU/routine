import type { Migration } from './types';

export const migration: Migration = {
  version: 2,
  name: 'instances',
  statements: [
    `CREATE TABLE routine_instances (
      id            TEXT PRIMARY KEY,
      routine_id    TEXT NOT NULL REFERENCES routines(id),
      local_date    TEXT NOT NULL,
      planned_start INTEGER NOT NULL,
      planned_end   INTEGER NOT NULL,
      state         TEXT NOT NULL,
      started_at    INTEGER,
      ended_at      INTEGER,
      created_at    INTEGER NOT NULL,
      updated_at    INTEGER NOT NULL,
      UNIQUE (routine_id, local_date)
    );`,
    `CREATE TABLE task_occurrences (
      id                   TEXT PRIMARY KEY,
      task_id              TEXT NOT NULL REFERENCES tasks(id),
      routine_instance_id  TEXT REFERENCES routine_instances(id),
      scheduled_date       TEXT NOT NULL,
      origin_date          TEXT NOT NULL,
      kind                 TEXT NOT NULL DEFAULT 'regular',
      scheduled_at         INTEGER,
      status               TEXT NOT NULL,
      completed_at         INTEGER,
      carried_from_id      TEXT,
      transferred_to_id    TEXT,
      transferred_from_id  TEXT,
      notes                TEXT,
      created_at           INTEGER NOT NULL,
      updated_at           INTEGER NOT NULL,
      UNIQUE (task_id, origin_date, kind)
    );`,
    'CREATE INDEX idx_occ_pending ON task_occurrences(scheduled_date, status);',
    'CREATE INDEX idx_occ_routine ON task_occurrences(routine_instance_id, status);',
  ],
};
