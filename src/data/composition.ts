import type { SqlExecutor } from './sqlite/driver';
import {
  createBlockedAppsRepository,
  type BlockedAppsRepository,
} from './blocking/blocked-apps.repository';
import {
  createListsRepository,
  type ListsRepository,
} from './lists/lists.repository';
import {
  createInstancesRepository,
  type InstancesRepository,
} from './routines/instances.repository';
import {
  createRoutinesRepository,
  type RoutinesRepository,
} from './routines/routines.repository';
import {
  createSettingsRepository,
  type SettingsRepository,
} from './settings/settings.repository';
import {
  createOccurrencesRepository,
  type OccurrencesRepository,
} from './tasks/occurrences.repository';
import {
  createTasksRepository,
  type TasksRepository,
} from './tasks/tasks.repository';
import {
  createTaskItemsRepository,
  type TaskItemsRepository,
} from './tasks/task-items.repository';

export interface Repositories {
  settings: SettingsRepository;
  routines: RoutinesRepository;
  instances: InstancesRepository;
  tasks: TasksRepository;
  taskItems: TaskItemsRepository;
  occurrences: OccurrencesRepository;
  lists: ListsRepository;
  blockedApps: BlockedAppsRepository;
}

export function createRepositories(db: SqlExecutor): Repositories {
  return {
    settings: createSettingsRepository(db),
    routines: createRoutinesRepository(db),
    instances: createInstancesRepository(db),
    tasks: createTasksRepository(db),
    taskItems: createTaskItemsRepository(db),
    occurrences: createOccurrencesRepository(db),
    lists: createListsRepository(db),
    blockedApps: createBlockedAppsRepository(db),
  };
}
