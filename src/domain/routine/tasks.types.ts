export type CarryOverPolicy = 'missed' | 'accumulate';

export interface Task {
  id: string;
  routineId: string | null;
  listId: string | null;
  title: string;
  description: string | null;
  priority: number;
  category: string | null;
  color: string | null;
  icon: string | null;
  estimatedMin: number | null;
  isRequired: boolean;
  carryOverPolicy: CarryOverPolicy;
  rrule: string | null;
  dtstart: string;
  dueTimeMin: number | null;
  reminderOffsets: number[];
  position: number;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
  archivedAt: number | null;
}
