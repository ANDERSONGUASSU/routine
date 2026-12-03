import { View, type ViewProps } from 'react-native';
import { useAppTheme } from '../theme';

export function Card({ style, ...rest }: ViewProps) {
  const theme = useAppTheme();
  return (
    <View
      {...rest}
      style={[
        {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.lg,
          borderWidth: 1,
          borderColor: theme.colors.border,
          padding: theme.spacing.lg,
        },
        theme.dark ? null : theme.shadow.card,
        style,
      ]}
    />
  );
}
