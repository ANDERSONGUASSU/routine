import { Pressable } from 'react-native';
import { Plus } from 'lucide-react-native';
import { useAppTheme } from '../theme';

export interface FABProps {
  onPress: () => void;
  accessibilityLabel: string;
}

export function FAB({ onPress, accessibilityLabel }: FABProps) {
  const theme = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => ({
        position: 'absolute',
        right: theme.spacing.lg,
        bottom: theme.spacing.lg,
        width: 56,
        height: 56,
        borderRadius: theme.radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.accent,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Plus size={26} color="#ffffff" />
    </Pressable>
  );
}
