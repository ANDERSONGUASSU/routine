import { View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { Button } from '../../../ui/components/Button';
import { useAppTheme } from '../../../ui/theme';
import { LOAD_ERROR } from '../hooks/useStatusLoad';

export interface NotificationStatusFallbackProps {
  readonly loading: boolean;
  readonly error: string | null;
  readonly onRetry: () => void;
}

export function NotificationStatusFallback({
  loading,
  error,
  onRetry,
}: NotificationStatusFallbackProps) {
  const theme = useAppTheme();

  if (loading) {
    return <AppText muted>Verificando permissões…</AppText>;
  }

  return (
    <View style={{ gap: theme.spacing.md }}>
      <AppText muted>{error ?? LOAD_ERROR}</AppText>
      <Button label="Tentar de novo" onPress={onRetry} />
    </View>
  );
}
