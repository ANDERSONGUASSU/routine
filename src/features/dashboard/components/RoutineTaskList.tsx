import { View } from 'react-native';
import type { TaskOccurrenceWithTask } from '../../../data/tasks/occurrences.mappers';
import { TaskRow } from '../../../ui/components/TaskRow';

export interface RoutineTaskListProps {
  tasks: readonly TaskOccurrenceWithTask[];
  onToggleTask(occurrence: TaskOccurrenceWithTask): void;
  onTaskActions(occurrence: TaskOccurrenceWithTask): void;
}

export function RoutineTaskList({
  tasks,
  onToggleTask,
  onTaskActions,
}: RoutineTaskListProps) {
  return (
    <View>
      {tasks.map(task => (
        <TaskRow
          key={task.id}
          title={task.title}
          required={task.isRequired}
          done={task.status === 'done'}
          onPress={() => onToggleTask(task)}
          onLongPress={() => onTaskActions(task)}
        />
      ))}
    </View>
  );
}
