import { View } from 'react-native';
import { useAppTheme } from '../../../ui/theme';
import type { NotificationTone } from '../notifications.types';

const DOT_COLORS = {
  ok: 'success',
  alert: 'warning',
  neutral: 'muted',
} as const;

export function StatusDot({ tone }: { readonly tone: NotificationTone }) {
  const theme = useAppTheme();
  return (
    <View
      style={{
        width: theme.spacing.sm,
        height: theme.spacing.sm,
        borderRadius: theme.radius.pill,
        backgroundColor: theme.colors[DOT_COLORS[tone]],
      }}
    />
  );
}
