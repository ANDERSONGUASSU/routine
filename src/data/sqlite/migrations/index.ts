import { migration as core } from './001-core';
import { migration as instances } from './002-instances';
import { migration as misc } from './003-misc';
import { migration as taskItems } from './004-task-items';
import type { Migration } from './types';

export const migrations: Migration[] = [core, instances, misc, taskItems].sort(
  (a, b) => a.version - b.version,
);
