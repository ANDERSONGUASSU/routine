import { View } from 'react-native';
import { Screen } from '../../../ui/components/Screen';
import { SectionHeader } from '../../../ui/components/SectionHeader';
import { Skeleton } from '../../../ui/components/Skeleton';
import { useAppTheme } from '../../../ui/theme';

export function RoutinesSkeleton() {
  const theme = useAppTheme();
  return (
    <Screen scroll>
      <SectionHeader title="Rotinas" />
      <View style={{ gap: theme.spacing.md }}>
        <Skeleton height={140} radius={theme.radius.lg} />
        <Skeleton height={140} radius={theme.radius.lg} />
      </View>
    </Screen>
  );
}
