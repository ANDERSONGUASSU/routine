import { memo } from 'react';
import { View } from 'react-native';
import type { Task } from '../../../domain/routine/types';
import { AppText } from '../../../ui/components/AppText';
import { Badge } from '../../../ui/components/Badge';
import { Button } from '../../../ui/components/Button';
import { Card } from '../../../ui/components/Card';
import { useAppTheme } from '../../../ui/theme';
import { priorityLabel, taskMeta } from '../lib/task-labels';
import { summarizeRecurrence } from '../lib/task-recurrence';
import { DangerButton } from './DangerButton';

export interface TaskListRowProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDuplicate: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export const TaskListRow = memo(function TaskListRowView({
  task,
  onEdit,
  onDuplicate,
  onDelete,
}: TaskListRowProps) {
  const theme = useAppTheme();
  const meta = taskMeta(task);
  return (
    <Card style={{ gap: theme.spacing.sm }}>
      <View style={{ gap: theme.spacing.xs }}>
        <AppText weight="600">{task.title}</AppText>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: theme.spacing.xs,
          }}
        >
          {task.isRequired ? (
            <Badge label="Obrigatória" tone="warning" />
          ) : null}
          <Badge label={priorityLabel(task.priority)} tone="accent" />
          <Badge
            label={summarizeRecurrence(task.rrule, task.dtstart)}
            tone={task.rrule === null ? 'neutral' : 'accent'}
          />
          {task.carryOverPolicy === 'accumulate' ? (
            <Badge label="Acumula" tone="warning" />
          ) : null}
        </View>
        {meta ? (
          <AppText variant="caption" muted>
            {meta}
          </AppText>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
        <View style={{ flex: 1 }}>
          <Button
            label="Editar"
            variant="ghost"
            onPress={() => onEdit(task)}
            accessibilityLabel={`Editar tarefa ${task.title}`}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Button
            label="Duplicar"
            variant="ghost"
            onPress={() => onDuplicate(task)}
            accessibilityLabel={`Duplicar tarefa ${task.title}`}
          />
        </View>
        <DangerButton
          label="Excluir"
          accessibilityLabel={`Excluir tarefa ${task.title}`}
          onPress={() => onDelete(task)}
        />
      </View>
    </Card>
  );
});
