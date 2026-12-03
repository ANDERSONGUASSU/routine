import { View } from 'react-native';
import type { Routine } from '../../../domain/routine/types';
import { Button } from '../../../ui/components/Button';
import { useAppTheme } from '../../../ui/theme';
import { DangerButton } from './DangerButton';

interface Props {
  routine: Routine;
  onOpenTasks: (routine: Routine) => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function RoutineCardActions({
  routine,
  onOpenTasks,
  onEdit,
  onDelete,
}: Props) {
  const theme = useAppTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: theme.spacing.sm,
        flexWrap: 'wrap',
      }}
    >
      <View style={{ flexGrow: 1, minWidth: 120 }}>
        <Button
          label="Tarefas"
          variant="ghost"
          onPress={() => onOpenTasks(routine)}
          accessibilityLabel={`Gerenciar tarefas de ${routine.name}`}
        />
      </View>
      <View style={{ flexGrow: 1, minWidth: 120 }}>
        <Button
          label="Editar horário"
          variant="ghost"
          onPress={onEdit}
          accessibilityLabel={`Editar horário de ${routine.name}`}
        />
      </View>
      <DangerButton
        label="Excluir"
        accessibilityLabel={`Excluir rotina ${routine.name}`}
        onPress={onDelete}
      />
    </View>
  );
}
