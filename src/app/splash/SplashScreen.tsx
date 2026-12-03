/* eslint-disable react-native/no-inline-styles */
import { ActivityIndicator, View } from 'react-native';
import { AppText } from '../../ui/components/AppText';
import { useAppTheme } from '../../ui/theme';

export function SplashScreen() {
  const theme = useAppTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.background,
        gap: theme.spacing.sm,
      }}
    >
      <AppText variant="title" color={theme.colors.accent}>
        Rotina
      </AppText>
      <AppText muted>Suas rotinas, tarefas e foco.</AppText>
      <ActivityIndicator
        color={theme.colors.accent}
        style={{ marginTop: 16 }}
      />
    </View>
  );
}
