import { ListChecks } from 'lucide-react-native';
import { EmptyState } from '../../../ui/components/EmptyState';
import { Screen } from '../../../ui/components/Screen';
import { useAppTheme } from '../../../ui/theme';

export function ListsScreen() {
  const theme = useAppTheme();
  return (
    <Screen>
      <EmptyState
        title="Listas"
        description="Listas independentes chegam na Fase 2."
        icon={<ListChecks size={40} color={theme.colors.accent} />}
      />
    </Screen>
  );
}
