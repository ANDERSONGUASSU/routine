import { CalendarDays } from 'lucide-react-native';
import { EmptyState } from '../../../ui/components/EmptyState';
import { Screen } from '../../../ui/components/Screen';
import { useAppTheme } from '../../../ui/theme';

export function RoutinesScreen() {
  const theme = useAppTheme();
  return (
    <Screen>
      <EmptyState
        title="Rotinas"
        description="Editar rotinas e horários chega na Fase 2."
        icon={<CalendarDays size={40} color={theme.colors.accent} />}
      />
    </Screen>
  );
}
