import { minutesToClock } from '../../../core/dates';
import type { Task } from '../../../domain/routine/types';
import type { TaskFormState, TaskFormValues } from '../tasks.types';
import { recurrenceOf } from './task-recurrence';
import type { TaskFormCheck } from './task-validation';

export function emptyForm(): TaskFormState {
  return {
    title: '',
    description: '',
    priority: 2,
    estimated: '',
    dueTime: '',
    reminderOffsets: [10],
    isRequired: false,
    recurrence: 'none',
    carryOver: 'missed',
    subtasks: '',
  };
}

export function formFromTask(task: Task): TaskFormState {
  return {
    title: task.title,
    description: task.description ?? '',
    priority: task.priority === 1 || task.priority === 3 ? task.priority : 2,
    estimated: task.estimatedMin === null ? '' : String(task.estimatedMin),
    dueTime: task.dueTimeMin === null ? '' : minutesToClock(task.dueTimeMin),
    reminderOffsets: [...task.reminderOffsets],
    isRequired: task.isRequired,
    recurrence: recurrenceOf(task.rrule),
    carryOver: task.carryOverPolicy,
    subtasks: '',
  };
}

export function formToValues(
  state: TaskFormState,
  check: TaskFormCheck,
): TaskFormValues {
  return {
    title: state.title.trim(),
    description: state.description.trim(),
    priority: state.priority,
    estimatedMin: check.estimatedMin,
    dueTimeMin: check.dueTimeMin,
    reminderOffsets: check.reminderOffsets,
    isRequired: state.isRequired,
    recurrence: state.recurrence,
    carryOver: state.recurrence === 'none' ? 'missed' : state.carryOver,
    subtasks: state.subtasks,
  };
}
