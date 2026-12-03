import { TextInput, View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';

interface FormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  accessibilityLabel: string;
  placeholder: string;
  maxLength?: number;
}

export function FormField({
  label,
  value,
  onChange,
  accessibilityLabel,
  placeholder,
  maxLength,
}: FormFieldProps) {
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
        maxLength={maxLength}
        style={{
          minHeight: 44,
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.sm,
          paddingHorizontal: theme.spacing.md,
          color: theme.colors.text,
          backgroundColor: theme.colors.surface,
        }}
      />
    </View>
  );
}

interface TimeFieldsProps {
  start: string;
  end: string;
  onStart: (value: string) => void;
  onEnd: (value: string) => void;
}

export function TimeFields({ start, end, onStart, onEnd }: TimeFieldsProps) {
  const theme = useAppTheme();
  return (
    <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
      <View style={{ flex: 1 }}>
        <FormField
          label="Início"
          value={start}
          onChange={onStart}
          accessibilityLabel="Horário de início da rotina"
          placeholder="HH:mm"
          maxLength={5}
        />
      </View>
      <View style={{ flex: 1 }}>
        <FormField
          label="Fim"
          value={end}
          onChange={onEnd}
          accessibilityLabel="Horário de fim da rotina"
          placeholder="HH:mm"
          maxLength={5}
        />
      </View>
    </View>
  );
}
