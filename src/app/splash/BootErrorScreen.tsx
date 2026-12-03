/* eslint-disable react-native/no-inline-styles */
import { View } from 'react-native';
import { RefreshCw } from 'lucide-react-native';
import { AppText } from '../../ui/components/AppText';
import { Button } from '../../ui/components/Button';
import { useAppTheme } from '../../ui/theme';

export interface BootErrorScreenProps {
  message: string;
  onRetry: () => void;
}

export function BootErrorScreen({ message, onRetry }: BootErrorScreenProps) {
  const theme = useAppTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: theme.spacing.xl,
        gap: theme.spacing.md,
        backgroundColor: theme.colors.background,
      }}
    >
      <RefreshCw size={40} color={theme.colors.danger} />
      <AppText variant="heading" style={{ textAlign: 'center' }}>
        Não foi possível iniciar
      </AppText>
      <AppText muted style={{ textAlign: 'center' }}>
        {message}
      </AppText>
      <Button label="Tentar novamente" onPress={onRetry} />
    </View>
  );
}
