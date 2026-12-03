import { Pressable, type PressableProps } from 'react-native';
import { useAppTheme } from '../theme';
import { AppText } from './AppText';

export interface ButtonProps extends Omit<PressableProps, 'children'> {
  label: string;
  variant?: 'primary' | 'ghost';
}

export function Button({
  label,
  variant = 'primary',
  disabled,
  style,
  ...rest
}: ButtonProps) {
  const theme = useAppTheme();
  const primary = variant === 'primary';
  return (
    <Pressable
      {...rest}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      style={({ pressed }) => [
        {
          minHeight: 44,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: theme.spacing.xl,
          borderRadius: theme.radius.md,
          opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
          backgroundColor: primary ? theme.colors.accent : 'transparent',
          borderWidth: primary ? 0 : 1,
          borderColor: theme.colors.border,
        },
        typeof style === 'function' ? style({ pressed }) : style,
      ]}
    >
      <AppText weight="600" color={primary ? '#ffffff' : theme.colors.text}>
        {label}
      </AppText>
    </Pressable>
  );
}
