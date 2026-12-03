import { View } from 'react-native';
import { Card } from '../../../ui/components/Card';
import { Skeleton } from '../../../ui/components/Skeleton';
import { useAppTheme } from '../../../ui/theme';

export function DashboardSkeleton() {
  const theme = useAppTheme();
  return (
    <View style={{ gap: theme.spacing.lg }}>
      <View style={{ gap: theme.spacing.sm }}>
        <Skeleton height={34} width="60%" />
        <Skeleton height={16} width="45%" />
      </View>
      <Card style={{ gap: theme.spacing.md }}>
        <Skeleton height={24} width="40%" />
        <Skeleton height={88} width={88} radius={44} />
        <Skeleton height={16} width="80%" />
      </Card>
      <Card>
        <Skeleton height={18} width="55%" />
      </Card>
    </View>
  );
}
