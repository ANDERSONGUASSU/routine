import { View } from 'react-native';
import { CurrentRoutineCard } from './CurrentRoutineCard';
import { AppText } from '../../../ui/components/AppText';

export interface CurrentRoutineTasksProps {
  routine: any;
  tasks: any[];
  totalRequired: number;
  pendingRequired: number;
  rate: number;
  onToggleTask: (occurrence: any) => void;
  onTaskActions: (occurrence: any) => void;
}

export function CurrentRoutineTasks({
  routine,
  tasks,
  totalRequired,
  pendingRequired,
  rate,
  onToggleTask,
  onTaskActions,
}: CurrentRoutineTasksProps) {
  return (
    <View>
      <CurrentRoutineCard
        routine={routine}
        tasks={tasks}
        totalRequired={totalRequired}
        pendingRequired={pendingRequired}
        rate={rate}
        onToggleTask={onToggleTask}
        onTaskActions={onTaskActions}
      />
      <AppText variant="caption" muted>
        Toque para concluir · segure para transferir
      </AppText>
    </View>
  );
}
