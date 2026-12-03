import { minutesToClock } from '../../../core/dates';
import type { Task } from '../../../domain/routine/types';

export const PRIORITY_OPTIONS = [
  { value: 1, label: 'Baixa' },
  { value: 2, label: 'Normal' },
  { value: 3, label: 'Alta' },
] as const;

export function priorityLabel(priority: number): string {
  return (
    PRIORITY_OPTIONS.find(option => option.value === priority)?.label ??
    'Normal'
  );
}

export function taskMeta(task: Task): string | null {
  const parts: string[] = [];
  if (task.estimatedMin !== null) parts.push(`${task.estimatedMin} min`);
  if (task.dueTimeMin !== null) parts.push(minutesToClock(task.dueTimeMin));
  return parts.length > 0 ? parts.join(' · ') : null;
}
