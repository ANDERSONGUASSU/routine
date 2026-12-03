import { View } from 'react-native';
import type { TaskOccurrenceWithTask } from '../../../data/tasks/occurrences.mappers';
import type { Routine } from '../../../domain/routine/types';
import { AppText } from '../../../ui/components/AppText';
import { Badge } from '../../../ui/components/Badge';
import { Card } from '../../../ui/components/Card';
import { ProgressRing } from '../../../ui/components/ProgressRing';
import { TaskRow } from '../../../ui/components/TaskRow';
import { useAppTheme } from '../../../ui/theme';
import { routineWindow } from '../lib/format';

export interface CurrentRoutineCardProps {
  routine: Routine;
  tasks: TaskOccurrenceWithTask[];
  totalRequired: number;
  pendingRequired: number;
  rate: number;
}

export function CurrentRoutineCard({
  routine,
  tasks,
  totalRequired,
  pendingRequired,
  rate,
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

      <View>
        {tasks.map(task => (
          <TaskRow
            key={task.id}
            title={task.title}
            required={task.isRequired}
            done={task.status === 'done'}
          />
        ))}
      </View>
    </Card>
  );
}
