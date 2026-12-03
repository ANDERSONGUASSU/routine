import { View } from 'react-native';
import { useAppTheme } from '../theme';
import { AppText } from './AppText';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
}

export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  const theme = useAppTheme();
  const backgrounds: Record<BadgeTone, string> = {
    neutral: theme.colors.surfaceAlt,
    accent: theme.colors.accentSoft,
    success: theme.colors.surfaceAlt,
    warning: theme.colors.surfaceAlt,
    danger: theme.colors.surfaceAlt,
  };
  const foreground: Record<BadgeTone, string> = {
    neutral: theme.colors.muted,
    accent: theme.colors.accent,
    success: theme.colors.success,
    warning: theme.colors.warning,
    danger: theme.colors.danger,
  };

  return (
    <View
      style={{
        alignSelf: 'flex-start',
        backgroundColor: backgrounds[tone],
        borderRadius: theme.radius.pill,
        paddingHorizontal: theme.spacing.sm,
        paddingVertical: 2,
      }}
    >
      <AppText variant="caption" weight="600" color={foreground[tone]}>
        {label}
      </AppText>
    </View>
  );
}
