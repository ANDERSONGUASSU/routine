export type OccurrenceKind = 'regular' | 'carry';

export type OccurrenceStatus =
  | 'pending'
  | 'done'
  | 'skipped'
  | 'missed'
  | 'transferred'
  | 'postponed';

export interface TaskOccurrence {
  id: string;
  taskId: string;
  routineInstanceId: string | null;
  scheduledDate: string;
  originDate: string;
  kind: OccurrenceKind;
  scheduledAt: number | null;
  status: OccurrenceStatus;
  completedAt: number | null;
  carriedFromId: string | null;
  transferredToId: string | null;
  transferredFromId: string | null;
  notes: string | null;
  createdAt: number;
  updatedAt: number;
}
