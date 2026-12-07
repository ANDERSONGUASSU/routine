import { Switch, View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';

interface Props {
  label: string;
  description: string;
  value: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}

export function NotificationPreferenceSwitch({
  label,
  description,
  value,
  disabled = false,
  onChange,
}: Props) {
  const theme = useAppTheme();
  return (
    <View
      style={{
        minHeight: 52,
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
      }}
    >
      <View style={{ flex: 1 }}>
        <AppText weight="600">{label}</AppText>
        <AppText variant="caption" muted>
          {description}
        </AppText>
      </View>
      <Switch
        value={value}
        disabled={disabled}
        onValueChange={onChange}
        accessibilityLabel={label}
        accessibilityRole="switch"
      />
    </View>
  );
}
