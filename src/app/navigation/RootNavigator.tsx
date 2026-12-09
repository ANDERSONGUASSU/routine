import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DashboardScreen } from '../../features/dashboard/screens/DashboardScreen';
import { useDashboardStore } from '../../features/dashboard/state/dashboard.store';
import { ListsScreen } from '../../features/lists/screens/ListsScreen';
import { RoutinesScreen } from '../../features/routines/screens/RoutinesScreen';
import { StatsScreen } from '../../features/stats/screens/StatsScreen';
import { useAppTheme } from '../../ui/theme';
import { tabBarIcons } from './TabBarIcons';
import { useAppReconcile } from './use-app-reconcile';
import { SettingsStack } from './SettingsStack';

const Tab = createBottomTabNavigator();

export function RootNavigator() {
  const theme = useAppTheme();
  const layer = useDashboardStore(state => state.layer);
  const bump = useDashboardStore(state => state.bump);
  const resync = useAppReconcile(layer, bump);
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
        tabBarLabelStyle: { fontSize: 12 },
      }}
    >
      <Tab.Screen
        name="Home"
        component={DashboardScreen}
        options={{
          title: 'Início',
          tabBarIcon: tabBarIcons.Home,
        }}
      />
      <Tab.Screen
        name="Routines"
        options={{
          title: 'Rotinas',
          tabBarIcon: tabBarIcons.Routines,
        }}
      >
        {() => <RoutinesScreen layer={layer} onChanged={bump} />}
      </Tab.Screen>
      <Tab.Screen
        name="Lists"
        component={ListsScreen}
        options={{
          title: 'Listas',
          tabBarIcon: tabBarIcons.Lists,
        }}
      />
      <Tab.Screen
        name="Stats"
        component={StatsScreen}
        options={{
          title: 'Estatísticas',
          tabBarIcon: tabBarIcons.Stats,
        }}
      />
      <Tab.Screen
        name="Settings"
        options={{
          title: 'Ajustes',
          tabBarIcon: tabBarIcons.Settings,
        }}
      >
        {() =>
          layer ? (
            <SettingsStack layer={layer} onPolicyChanged={resync} />
          ) : null
        }
      </Tab.Screen>
    </Tab.Navigator>
  );
}
