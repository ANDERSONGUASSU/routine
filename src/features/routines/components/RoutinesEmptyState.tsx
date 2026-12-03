import { CalendarDays } from 'lucide-react-native';
import { Button } from '../../../ui/components/Button';
import { EmptyState } from '../../../ui/components/EmptyState';
import { Screen } from '../../../ui/components/Screen';
import { useAppTheme } from '../../../ui/theme';

interface Props {
  onCreate: () => void;
}

export function RoutinesEmptyState({ onCreate }: Props) {
  const theme = useAppTheme();
  return (
    <Screen>
      <EmptyState
        title="Nenhuma rotina"
        description="Crie rotinas para organizar seu dia."
        icon={<CalendarDays size={40} color={theme.colors.accent} />}
        action={
          <Button
            label="Criar rotina"
            onPress={onCreate}
            accessibilityLabel="Criar rotina"
          />
        }
      />
    </Screen>
  );
}
