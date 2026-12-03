import type { Migration } from './types';

export const migration: Migration = {
  version: 4,
  name: 'task-items',
  statements: [
    `CREATE TABLE task_items (
      id          TEXT PRIMARY KEY,
      task_id     TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
      title       TEXT NOT NULL,
      done        INTEGER NOT NULL DEFAULT 0,
      position    INTEGER NOT NULL DEFAULT 0,
      created_at  INTEGER NOT NULL,
      updated_at  INTEGER NOT NULL
    );`,
    'CREATE INDEX idx_task_items_task ON task_items(task_id, position);',
  ],
};
