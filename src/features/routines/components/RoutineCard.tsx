import { useState } from 'react';
import { Alert, View } from 'react-native';
import type { Routine } from '../../../domain/routine/types';
import { Badge } from '../../../ui/components/Badge';
import { Card } from '../../../ui/components/Card';
import { useAppTheme } from '../../../ui/theme';
import { crossesMidnight } from '../lib/window';
import { RoutineCardActions } from './RoutineCardActions';
import { RoutineCardHeader } from './RoutineCardHeader';
import { RoutineWindowEditor } from './RoutineWindowEditor';

interface Props {
  routine: Routine;
  routines: Routine[];
  onToggle: (routine: Routine, enabled: boolean) => Promise<void>;
  onSaveWindow: (
    routine: Routine,
    startMin: number,
    endMin: number,
  ) => Promise<void>;
  onDelete: (routine: Routine) => void;
  onOpenTasks: (routine: Routine) => void;
}

export function RoutineCard({
  routine,
  routines,
  onToggle,
  onSaveWindow,
  onDelete,
  onOpenTasks,
}: Props) {
  const theme = useAppTheme();
  const [editing, setEditing] = useState(false);

  const handleSave = async (startMin: number, endMin: number) => {
    await onSaveWindow(routine, startMin, endMin);
    setEditing(false);
  };

  const confirmDelete = () => {
    Alert.alert(
      'Excluir rotina',
      'As tarefas futuras desta rotina deixarão de aparecer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => onDelete(routine),
        },
      ],
    );
  };

  return (
    <Card style={{ gap: theme.spacing.sm }}>
      <RoutineCardHeader routine={routine} onToggle={onToggle} />
      <View
        style={{
          flexDirection: 'row',
          gap: theme.spacing.sm,
          flexWrap: 'wrap',
        }}
      >
        {crossesMidnight(routine.startMin, routine.endMin) ? (
          <Badge label="Atravessa a meia-noite" tone="warning" />
        ) : null}
        {!routine.enabled ? <Badge label="Inativa" tone="neutral" /> : null}
      </View>
      {editing ? (
        <RoutineWindowEditor
          routine={routine}
          routines={routines}
          onSave={handleSave}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <RoutineCardActions
          routine={routine}
          onOpenTasks={onOpenTasks}
          onEdit={() => setEditing(true)}
          onDelete={confirmDelete}
        />
      )}
    </Card>
  );
}
