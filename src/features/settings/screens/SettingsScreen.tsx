import { Settings } from 'lucide-react-native';
import { EmptyState } from '../../../ui/components/EmptyState';
import { Screen } from '../../../ui/components/Screen';
import { useAppTheme } from '../../../ui/theme';

export function SettingsScreen() {
  const theme = useAppTheme();
  return (
    <Screen>
      <EmptyState
        title="Ajustes"
        description="Permissões, bloqueio e backup chegam nas próximas fases."
        icon={<Settings size={40} color={theme.colors.accent} />}
      />
    </Screen>
  );
}
