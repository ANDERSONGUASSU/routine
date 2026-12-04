import { Alert, useWindowDimensions, View } from 'react-native';
import type { DataLayer } from '../../../data/data-layer';
import type { Routine, Task } from '../../../domain/routine/types';
import { AppText } from '../../../ui/components/AppText';
import { Button } from '../../../ui/components/Button';
import { Card } from '../../../ui/components/Card';
import { useAppTheme } from '../../../ui/theme';
import { useTaskList } from '../hooks/useTaskList';
import { TaskListContent } from './TaskListContent';

interface Props {
  routine: Routine;
  layer: DataLayer | null;
  onClose: () => void;
  onChanged?: (() => void) | undefined;
  onCreate: () => void;
  onEdit: (task: Task) => void;
}

export function TaskListSheet({
  routine,
  layer,
  onClose,
  onChanged,
  onCreate,
  onEdit,
}: Props) {
  const theme = useAppTheme();
  const { height } = useWindowDimensions();
  const { tasks, loading, error, reload, remove, duplicate, reorder } =
    useTaskList(routine, layer, onChanged);
  const listHeight = Math.min(height * 0.45, 360);

  const confirmDelete = (task: Task) => {
    Alert.alert('Excluir tarefa', `Remover "${task.title}" da rotina?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => void remove(task),
      },
    ]);
  };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: theme.colors.overlay,
      }}
    >
      <Card
        style={{
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
          maxHeight: '90%',
          gap: theme.spacing.md,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="heading">Tarefas</AppText>
            <AppText variant="caption" muted>
              {routine.name}
            </AppText>
          </View>
          <Button
            label="Fechar"
            variant="ghost"
            onPress={onClose}
            accessibilityLabel="Fechar tarefas da rotina"
          />
        </View>
        <Button
          label="Nova tarefa"
          onPress={onCreate}
          accessibilityLabel="Criar nova tarefa"
        />
        <TaskListContent
          tasks={tasks}
          loading={loading}
          error={error}
          listHeight={listHeight}
          onReload={() => void reload()}
          onEdit={onEdit}
          onDuplicate={task => void duplicate(task)}
          onDelete={confirmDelete}
          onReorder={nextTasks => void reorder(nextTasks)}
        />
      </Card>
    </View>
  );
}
