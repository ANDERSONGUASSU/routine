import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useAppTheme } from '../theme';
import { AppText } from './AppText';

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
}: EmptyStateProps) {
  const theme = useAppTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: theme.spacing.xl,
        gap: theme.spacing.sm,
      }}
    >
      {icon}
      <AppText variant="heading" style={{ textAlign: 'center' }}>
        {title}
      </AppText>
      {description ? (
        <AppText muted style={{ textAlign: 'center' }}>
          {description}
        </AppText>
      ) : null}
      {action}
    </View>
  );
}
