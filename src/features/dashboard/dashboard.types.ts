import type { TaskOccurrenceWithTask } from '../../data/tasks/occurrences.mappers';
import type { Routine, RoutineInstance } from '../../domain/routine/types';

export interface DashboardSnapshot {
  today: string;
  now: number;
  routines: Routine[];
  instances: RoutineInstance[];
  current: RoutineInstance | null;
  next: RoutineInstance | null;
  tasks: TaskOccurrenceWithTask[];
  totalRequired: number;
  pendingRequired: number;
  rate: number;
}

export interface DashboardLoad {
  loading: boolean;
  error: string | null;
  data: DashboardSnapshot | null;
}
