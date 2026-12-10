import { Pressable, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';

export interface SettingsLinkRowProps {
  title: string;
  description?: string;
  onPress: () => void;
}

export function SettingsLinkRow({
  title,
  description,
  onPress,
}: SettingsLinkRowProps) {
  const theme = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => ({
        minHeight: 44,
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        paddingVertical: theme.spacing.sm,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <View style={{ flex: 1 }}>
        <AppText weight="600">{title}</AppText>
        {description ? (
          <AppText variant="caption" muted>
            {description}
          </AppText>
        ) : null}
      </View>
      <ChevronRight size={20} color={theme.colors.muted} />
    </Pressable>
  );
}
