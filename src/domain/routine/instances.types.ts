import type { RoutineInstanceState } from './routines.types';

export interface RoutineInstance {
  id: string;
  routineId: string;
  localDate: string;
  plannedStart: number;
  plannedEnd: number;
  state: RoutineInstanceState;
  startedAt: number | null;
  endedAt: number | null;
  createdAt: number;
  updatedAt: number;
}
