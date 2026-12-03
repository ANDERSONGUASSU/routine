import { View } from 'react-native';
import type { Routine } from '../../../domain/routine/types';
import { AppText } from '../../../ui/components/AppText';
import { Button } from '../../../ui/components/Button';
import { Screen } from '../../../ui/components/Screen';
import { SectionHeader } from '../../../ui/components/SectionHeader';
import { useAppTheme } from '../../../ui/theme';
import { RoutineCard } from './RoutineCard';

interface Props {
  routines: Routine[];
  onCreate: () => void;
  onToggle: (routine: Routine, enabled: boolean) => Promise<void>;
  onSaveWindow: (
    routine: Routine,
    startMin: number,
    endMin: number,
  ) => Promise<void>;
  onDelete: (routine: Routine) => void;
  onOpenTasks: (routine: Routine) => void;
}

export function RoutinesList({
  routines,
  onCreate,
  onToggle,
  onSaveWindow,
  onDelete,
  onOpenTasks,
}: Props) {
  const theme = useAppTheme();
  return (
    <Screen scroll>
      <View style={{ gap: theme.spacing.md }}>
        <SectionHeader
          title="Rotinas"
          action={
            <Button
              label="Nova"
              variant="ghost"
              onPress={onCreate}
              accessibilityLabel="Criar nova rotina"
            />
          }
        />
        <AppText variant="caption" muted>
          Ajuste horários e ative as rotinas do seu dia.
        </AppText>
        {routines.map(routine => (
          <RoutineCard
            key={routine.id}
            routine={routine}
            routines={routines}
            onToggle={onToggle}
            onSaveWindow={onSaveWindow}
            onDelete={onDelete}
            onOpenTasks={onOpenTasks}
          />
        ))}
      </View>
    </Screen>
  );
}
