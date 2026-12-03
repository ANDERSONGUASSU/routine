import { ChartColumn } from 'lucide-react-native';
import { EmptyState } from '../../../ui/components/EmptyState';
import { Screen } from '../../../ui/components/Screen';
import { useAppTheme } from '../../../ui/theme';

export function StatsScreen() {
  const theme = useAppTheme();
  return (
    <Screen>
      <EmptyState
        title="Estatísticas"
        description="Taxas, sequências e histórico chegam na Fase 5."
        icon={<ChartColumn size={40} color={theme.colors.accent} />}
      />
    </Screen>
  );
}
