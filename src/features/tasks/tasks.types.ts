import type { DataLayer } from '../../data/data-layer';
import type { Routine, Task } from '../../domain/routine/types';

export interface TaskListModalProps {
  visible: boolean;
  routine: Routine;
  layer: DataLayer | null;
  onClose: () => void;
  onChanged?: (() => void) | undefined;
}

export interface TaskEditorProps {
  visible: boolean;
  routine: Routine;
  task: Task | null;
  layer: DataLayer | null;
  onClose: () => void;
  onSaved: () => void;
}

export type TaskPriority = 1 | 2 | 3;

export type RecurrenceKind =
  | 'none'
  | 'daily'
  | 'weekdays'
  | 'weekends'
  | 'weekly'
  | 'monthly';

export type CarryPolicy = 'missed' | 'accumulate';

export interface TaskFormState {
  title: string;
  description: string;
  priority: TaskPriority;
  estimated: string;
  dueTime: string;
  reminderOffsets: number[];
  isRequired: boolean;
  recurrence: RecurrenceKind;
  carryOver: CarryPolicy;
  subtasks: string;
}

export interface TaskFormValues {
  title: string;
  description: string;
  priority: TaskPriority;
  estimatedMin: number | null;
  dueTimeMin: number | null;
  reminderOffsets: number[];
  isRequired: boolean;
  recurrence: RecurrenceKind;
  carryOver: CarryPolicy;
  subtasks: string;
}
