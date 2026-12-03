export type RoutineBlockPolicy = 'inherit' | 'always' | 'never';

export type RoutineInstanceState =
  | 'waiting'
  | 'running'
  | 'completed'
  | 'closed_pending'
  | 'skipped';

export interface Routine {
  id: string;
  name: string;
  startMin: number;
  endMin: number;
  enabled: boolean;
  color: string | null;
  icon: string | null;
  position: number;
  blockPolicy: RoutineBlockPolicy;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
}
