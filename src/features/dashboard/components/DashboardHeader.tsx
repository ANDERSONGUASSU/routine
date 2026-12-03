import { View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';
import { greeting, longDate } from '../lib/format';

export interface DashboardHeaderProps {
  now: number;
  today: string;
}

export function DashboardHeader({ now, today }: DashboardHeaderProps) {
  const theme = useAppTheme();
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <AppText variant="title">{greeting(now)}</AppText>
      <AppText muted>{longDate(today)}</AppText>
    </View>
  );
}
