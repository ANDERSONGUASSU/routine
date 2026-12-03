import type { Routine } from '../../domain/routine/types';

export interface RoutinesScreenProps {
  layer: import('../../data/data-layer').DataLayer | null;
  onChanged?: () => void;
}

export type RoutineDraft = Pick<Routine, 'startMin' | 'endMin'>;

export interface CreateRoutineInput {
  name: string;
  startMin: number;
  endMin: number;
}

export interface RoutineFormValues {
  name: string;
  startMin: number;
  endMin: number;
}
