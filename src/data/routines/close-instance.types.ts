import type { Clock } from '../../core/clock';
import type { IdGenerator } from '../../core/ids';
import type { RoutineInstance } from '../../domain/routine/types';
import type { SettingsRepository } from '../settings/settings.repository';
import type { OccurrencesRepository } from '../tasks/occurrences.repository';
import type { TasksRepository } from '../tasks/tasks.repository';
import type { InstancesRepository } from './instances.repository';

export interface CloseInstanceDeps {
  occurrences: Pick<
    OccurrencesRepository,
    | 'listPendingByInstance'
    | 'countPendingCarryByTask'
    | 'updateStatus'
    | 'insertOccurrence'
    | 'moveToInstance'
    | 'setScheduledDate'
  >;
  tasks: Pick<TasksRepository, 'getTask'>;
  instances: Pick<InstancesRepository, 'listInstancesByDate'>;
  settings: Pick<SettingsRepository, 'getMaxCarryDays'>;
  materialize(day: string): Promise<void>;
  clock: Clock;
  ids: IdGenerator;
}

export interface CloseInstance {
  close(
    instance: RoutineInstance,
    nextInstance: RoutineInstance | null,
  ): Promise<void>;
}
