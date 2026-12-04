import {
  CalendarDays,
  ChartColumn,
  House,
  ListChecks,
  Settings,
} from 'lucide-react-native';

export type TabBarIconProps = {
  color: string;
  size: number;
};

export function HomeTabIcon({ color, size }: TabBarIconProps) {
  return <House color={color} size={size} />;
}

export function RoutinesTabIcon({ color, size }: TabBarIconProps) {
  return <CalendarDays color={color} size={size} />;
}

export function ListsTabIcon({ color, size }: TabBarIconProps) {
  return <ListChecks color={color} size={size} />;
}

export function StatsTabIcon({ color, size }: TabBarIconProps) {
  return <ChartColumn color={color} size={size} />;
}

export function SettingsTabIcon({ color, size }: TabBarIconProps) {
  return <Settings color={color} size={size} />;
}

export const tabBarIcons = {
  Home: HomeTabIcon,
  Routines: RoutinesTabIcon,
  Lists: ListsTabIcon,
  Stats: StatsTabIcon,
  Settings: SettingsTabIcon,
} as const;
