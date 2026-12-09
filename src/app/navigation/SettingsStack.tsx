import { useMemo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { DataLayer } from '../../data/data-layer';
import { BlockedAppsScreen } from '../../features/blocking';
import type { AppCatalog } from '../../features/blocking';
import { SettingsScreen } from '../../features/settings/screens/SettingsScreen';
import { routine } from '../../native/routine';
import { useAppTheme } from '../../ui/theme';

type SettingsStackParamList = {
  SettingsHome: undefined;
  BlockedApps: undefined;
};

const Stack = createNativeStackNavigator<SettingsStackParamList>();

export interface SettingsStackProps {
  layer: DataLayer;
  onPolicyChanged: () => Promise<void>;
}

export function SettingsStack({ layer, onPolicyChanged }: SettingsStackProps) {
  const theme = useAppTheme();
  const catalog = useMemo<AppCatalog>(
    () => ({
      listApps: () => routine.listInstalledApps(),
      iconBase64: (packageName: string) => routine.getAppIcon(packageName),
    }),
    [],
  );

  return (
    <Stack.Navigator>
      <Stack.Screen name="SettingsHome" options={{ headerShown: false }}>
        {({ navigation }) => (
          <SettingsScreen
            onOpenBlockedApps={() => navigation.navigate('BlockedApps')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen
        name="BlockedApps"
        options={{
          title: 'Apps bloqueados',
          headerTintColor: theme.colors.text,
          headerStyle: { backgroundColor: theme.colors.surface },
          headerShadowVisible: false,
        }}
      >
        {() => (
          <BlockedAppsScreen
            layer={layer}
            catalog={catalog}
            onPolicyChanged={onPolicyChanged}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
