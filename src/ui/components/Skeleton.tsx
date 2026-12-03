import { View } from 'react-native';
import { useAppTheme } from '../theme';

export interface SkeletonProps {
  height?: number;
  width?: number | `${number}%`;
  radius?: number;
}

export function Skeleton({
  height = 16,
  width = '100%',
  radius,
}: SkeletonProps) {
  const theme = useAppTheme();
  return (
    <View
      accessibilityLabel="Carregando"
      style={{
        height,
        width,
        borderRadius: radius ?? theme.radius.sm,
        backgroundColor: theme.colors.surfaceAlt,
      }}
    />
  );
}
