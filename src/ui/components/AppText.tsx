import { Text, type TextProps } from 'react-native';
import { useAppTheme } from '../theme';

type Variant = 'title' | 'heading' | 'body' | 'caption';

export interface AppTextProps extends TextProps {
  variant?: Variant;
  muted?: boolean;
  color?: string;
  weight?: '400' | '500' | '600' | '700';
}

export function AppText({
  variant = 'body',
  muted = false,
  color,
  weight,
  style,
  ...rest
}: AppTextProps) {
  const theme = useAppTheme();
  return (
    <Text
      {...rest}
      style={[
        theme.typography[variant],
        { color: color ?? (muted ? theme.colors.muted : theme.colors.text) },
        weight ? { fontWeight: weight } : null,
        style,
      ]}
    />
  );
}
