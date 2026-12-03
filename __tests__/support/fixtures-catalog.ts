import type {
  BlockedApp,
  Task,
  TaskList,
} from '../../src/domain/routine/types';
import { NOW, TODAY } from './fixtures-routine';

export function makeTask(o: Partial<Task> = {}): Task {
  return {
    id: 'task-1',
    routineId: 'routine-1',
    listId: null,
    title: 'Task',
    description: null,
    priority: 2,
    category: null,
    color: null,
    icon: null,
    estimatedMin: null,
    isRequired: true,
    carryOverPolicy: 'missed',
    rrule: null,
    dtstart: TODAY,
    dueTimeMin: null,
    reminderOffsets: [],
    position: 0,
    createdAt: NOW,
    updatedAt: NOW,
    deletedAt: null,
    archivedAt: null,
    ...o,
  };
}

export function makeList(o: Partial<TaskList> = {}): TaskList {
  return {
    id: 'list-1',
    name: 'Inbox',
    color: null,
    icon: null,
    position: 0,
    createdAt: NOW,
    updatedAt: NOW,
    deletedAt: null,
    ...o,
  };
}

export function makeBlockedApp(o: Partial<BlockedApp> = {}): BlockedApp {
  return {
    packageName: 'com.example.app',
    label: 'Example',
    enabled: true,
    scope: 'all',
    createdAt: NOW,
    ...o,
  };
}
