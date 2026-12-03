import ReorderableList, {
  reorderItems,
  type ReorderableListReorderEvent,
  useReorderableDrag,
} from 'react-native-reorderable-list';
import { Pressable } from 'react-native';
import { View } from 'react-native';
import type { Task } from '../../../domain/routine/types';
import { Button } from '../../../ui/components/Button';
import { EmptyState } from '../../../ui/components/EmptyState';
import { Skeleton } from '../../../ui/components/Skeleton';
import { useAppTheme } from '../../../ui/theme';
import { TaskListRow } from './TaskListRow';

interface Props {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  listHeight: number;
  onReload: () => void;
  onEdit: (task: Task) => void;
  onDuplicate: (task: Task) => void;
  onDelete: (task: Task) => void;
  onReorder: (tasks: Task[]) => void;
}

export function TaskListContent(props: Props) {
  const { tasks, loading, error, listHeight } = props;
  const theme = useAppTheme();
  const emptyStyle = { height: Math.min(listHeight, 220) };

  if (loading) {
    return (
      <View style={{ gap: theme.spacing.sm }}>
        <Skeleton height={88} radius={theme.radius.md} />
        <Skeleton height={88} radius={theme.radius.md} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={emptyStyle}>
        <EmptyState
          title="Não foi possível carregar"
          description={error}
          action={<Button label="Tentar novamente" onPress={props.onReload} />}
        />
      </View>
    );
  }

  if (tasks.length === 0) {
    return (
      <View style={emptyStyle}>
        <EmptyState
          title="Nenhuma tarefa"
          description="Crie a primeira tarefa desta rotina."
        />
      </View>
    );
  }

  return (
    <View style={{ height: listHeight }}>
      <ReorderableList
        data={tasks}
        keyExtractor={item => item.id}
        onReorder={(event: ReorderableListReorderEvent) =>
          props.onReorder(reorderItems(tasks, event.from, event.to))
        }
        renderItem={({ item }) => (
          <DraggableTaskRow
            task={item}
            onEdit={props.onEdit}
            onDuplicate={props.onDuplicate}
            onDelete={props.onDelete}
          />
        )}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={{ paddingBottom: theme.spacing.sm }}
      />
    </View>
  );
}

function Separator() {
  const theme = useAppTheme();
  return <View style={{ height: theme.spacing.sm }} />;
}

interface DraggableProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDuplicate: (task: Task) => void;
  onDelete: (task: Task) => void;
}

function DraggableTaskRow(props: DraggableProps) {
  const drag = useReorderableDrag();
  return (
    <Pressable onLongPress={drag} accessibilityRole="button">
      <TaskListRow
        task={props.task}
        onEdit={props.onEdit}
        onDuplicate={props.onDuplicate}
        onDelete={props.onDelete}
      />
    </Pressable>
  );
}
