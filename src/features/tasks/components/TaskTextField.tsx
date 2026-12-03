import { TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
  accessibilityLabel: string;
  placeholder: string;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions | undefined;
  maxLength?: number | undefined;
}

export function TaskTextField({
  label,
  value,
  onChange,
  accessibilityLabel,
  placeholder,
  multiline = false,
  keyboardType,
  maxLength,
}: Props) {
  const theme = useAppTheme();
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <AppText variant="caption" muted>
        {label}
      </AppText>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.muted}
        accessibilityLabel={accessibilityLabel}
        multiline={multiline}
        keyboardType={keyboardType}
        maxLength={maxLength}
        style={{
          minHeight: multiline ? 72 : 44,
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.sm,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: multiline ? theme.spacing.sm : 0,
          color: theme.colors.text,
          backgroundColor: theme.colors.background,
          textAlignVertical: multiline ? 'top' : 'center',
        }}
      />
    </View>
  );
}
