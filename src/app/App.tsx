import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useDashboardStore } from '../features/dashboard/state/dashboard.store';
import { useAppTheme } from '../ui/theme';
import { useBoot } from './hooks/useBoot';
import { createNavigationTheme } from './navigation/navigation-theme';
import { RootNavigator } from './navigation/RootNavigator';
import { BootErrorScreen } from './splash/BootErrorScreen';
import { SplashScreen } from './splash/SplashScreen';

export function App() {
  const theme = useAppTheme();
  const { retry } = useBoot();
  const status = useDashboardStore(state => state.status);
  const error = useDashboardStore(state => state.error);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} />
      {status === 'booting' ? <SplashScreen /> : null}
      {status === 'error' ? (
        <BootErrorScreen
          message={error ?? 'Erro inesperado.'}
          onRetry={retry}
        />
      ) : null}
      {status === 'ready' ? (
        <NavigationContainer theme={createNavigationTheme(theme)}>
          <RootNavigator />
        </NavigationContainer>
      ) : null}
    </SafeAreaProvider>
  );
}

export default App;
