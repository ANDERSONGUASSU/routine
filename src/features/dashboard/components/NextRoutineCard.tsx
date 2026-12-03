import { View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import type { Routine, RoutineInstance } from '../../../domain/routine/types';
import { AppText } from '../../../ui/components/AppText';
import { Card } from '../../../ui/components/Card';
import { useAppTheme } from '../../../ui/theme';
import { routineWindow, startLabel } from '../lib/format';

export interface NextRoutineCardProps {
  routine: Routine;
  instance: RoutineInstance;
}

export function NextRoutineCard({ routine, instance }: NextRoutineCardProps) {
  const theme = useAppTheme();
  return (
    <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="caption" muted>
          Próxima rotina
        </AppText>
        <AppText weight="600" style={{ fontSize: 18 }}>
          {routine.name}
        </AppText>
        <AppText variant="caption" muted>
          {routineWindow(routine)} · começa às{' '}
          {startLabel(instance.plannedStart)}
        </AppText>
      </View>
      <ChevronRight size={22} color={theme.colors.muted} />
    </Card>
  );
}
