import { Pressable } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';

interface Props {
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
}

export function DangerButton({ label, accessibilityLabel, onPress }: Props) {
  const theme = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => ({
        minHeight: 44,
        minWidth: 44,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: theme.spacing.lg,
        borderRadius: theme.radius.md,
        borderWidth: 1,
        borderColor: theme.colors.danger,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <AppText weight="600" color={theme.colors.danger}>
        {label}
      </AppText>
    </Pressable>
  );
}
