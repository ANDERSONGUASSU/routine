import { Pressable } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';

export interface SheetRowProps {
  label: string;
  onPress: () => void;
  destructive?: boolean;
  cancel?: boolean;
}

export function SheetRow({
  label,
  onPress,
  destructive = false,
  cancel = false,
}: SheetRowProps) {
  const theme = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({
        minHeight: 44,
        justifyContent: 'center',
        alignItems: cancel ? 'center' : 'flex-start',
        paddingHorizontal: theme.spacing.md,
        borderRadius: theme.radius.md,
        backgroundColor: pressed ? theme.colors.surfaceAlt : 'transparent',
      })}
    >
      <AppText
        {...(destructive ? { color: theme.colors.danger } : {})}
        {...(cancel ? { weight: '600' as const } : {})}
        muted={cancel}
      >
        {label}
      </AppText>
    </Pressable>
  );
}
