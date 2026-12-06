import { View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { Button } from '../../../ui/components/Button';
import { useAppTheme } from '../../../ui/theme';

export interface NotificationTestButtonProps {
  readonly sending: boolean;
  readonly sent: boolean;
  readonly error: string | null;
  readonly onPress: () => void;
}

export function NotificationTestButton({
  sending,
  sent,
  error,
  onPress,
}: NotificationTestButtonProps) {
  const theme = useAppTheme();

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <Button
        label="Enviar notificação de teste"
        disabled={sending}
        onPress={onPress}
      />
      {sent ? (
        <AppText variant="caption" color={theme.colors.success}>
          Notificação enviada.
        </AppText>
      ) : null}
      {error ? (
        <AppText variant="caption" color={theme.colors.warning}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
