import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  CalendarDays,
  ChartColumn,
  House,
  ListChecks,
  Settings,
} from 'lucide-react-native';
import { DashboardScreen } from '../../features/dashboard/screens/DashboardScreen';
import { useDashboardStore } from '../../features/dashboard/state/dashboard.store';
import { ListsScreen } from '../../features/lists/screens/ListsScreen';
import { RoutinesScreen } from '../../features/routines/screens/RoutinesScreen';
import { SettingsScreen } from '../../features/settings/screens/SettingsScreen';
import { StatsScreen } from '../../features/stats/screens/StatsScreen';
import { useAppTheme } from '../../ui/theme';
import { useAppReconcile } from './use-app-reconcile';

const Tab = createBottomTabNavigator();

export function RootNavigator() {
  const theme = useAppTheme();
  const layer = useDashboardStore(state => state.layer);
  const bump = useDashboardStore(state => state.bump);
  useAppReconcile(layer, bump);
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
          tabBarIcon: ({ color, size }) => <House color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Routines"
        options={{
          title: 'Rotinas',
          tabBarIcon: ({ color, size }) => (
            <CalendarDays color={color} size={size} />
          ),
        }}
      >
        {() => <RoutinesScreen layer={layer} onChanged={bump} />}
      </Tab.Screen>
      <Tab.Screen
        name="Lists"
        component={ListsScreen}
        options={{
          title: 'Listas',
          tabBarIcon: ({ color, size }) => (
            <ListChecks color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Stats"
        component={StatsScreen}
        options={{
          title: 'Estatísticas',
          tabBarIcon: ({ color, size }) => (
            <ChartColumn color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Ajustes',
          tabBarIcon: ({ color, size }) => (
            <Settings color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
