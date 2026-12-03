import { View } from 'react-native';
import type { TaskOccurrenceWithTask } from '../../../data/tasks/occurrences.mappers';
import type { Routine } from '../../../domain/routine/types';
import { AppText } from '../../../ui/components/AppText';
import { Badge } from '../../../ui/components/Badge';
import { Card } from '../../../ui/components/Card';
import { ProgressRing } from '../../../ui/components/ProgressRing';
import { useAppTheme } from '../../../ui/theme';
import { routineWindow } from '../lib/format';
import { RoutineTaskList } from './RoutineTaskList';

export interface CurrentRoutineCardProps {
  routine: Routine;
  tasks: TaskOccurrenceWithTask[];
  totalRequired: number;
  pendingRequired: number;
  rate: number;
  onToggleTask(occurrence: TaskOccurrenceWithTask): void;
  onTaskActions(occurrence: TaskOccurrenceWithTask): void;
}

export function CurrentRoutineCard({
  routine,
  tasks,
  totalRequired,
  pendingRequired,
  rate,
  onToggleTask,
  onTaskActions,
}: CurrentRoutineCardProps) {
  const theme = useAppTheme();
  const done = Math.max(0, totalRequired - pendingRequired);
  const finished = pendingRequired === 0 && totalRequired > 0;

  return (
    <Card style={{ gap: theme.spacing.md }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: theme.spacing.md,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: theme.spacing.sm,
          }}
        >
          <AppText variant="heading">{routine.name}</AppText>
          <AppText variant="caption" muted>
            {routineWindow(routine)}
          </AppText>
        </View>
        <Badge
          label={finished ? 'Concluída' : 'Em andamento'}
          tone={finished ? 'success' : 'accent'}
        />
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.lg,
        }}
      >
        <ProgressRing progress={rate} size={88}>
          <AppText variant="heading" weight="700">
            {done}/{totalRequired}
          </AppText>
        </ProgressRing>
        <View style={{ flex: 1, gap: theme.spacing.xs }}>
          <AppText weight="600">
            {pendingRequired === 0
              ? 'Tudo em dia por aqui.'
              : `${pendingRequired} tarefa(s) obrigatória(s) pendente(s).`}
          </AppText>
          <AppText variant="caption" muted>
            Conclua as obrigatórias para liberar os apps bloqueados.
          </AppText>
        </View>
      </View>

      <RoutineTaskList
        tasks={tasks}
        onToggleTask={onToggleTask}
        onTaskActions={onTaskActions}
      />
      <AppText variant="caption" muted>
        Toque para concluir · segure para transferir
      </AppText>
    </Card>
  );
}
