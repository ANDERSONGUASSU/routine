import { Pressable, View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';
import {
  MAX_REMINDERS,
  REMINDER_PRESETS,
  reminderLabel,
} from '../lib/task-reminders';

interface Props {
  value: number[];
  onChange: (offsets: number[]) => void;
}

export function TaskReminderChips({ value, onChange }: Props) {
  const theme = useAppTheme();
  const toggle = (offset: number) => {
    if (value.includes(offset)) {
      onChange(value.filter(item => item !== offset));
      return;
    }
    if (value.length >= MAX_REMINDERS) return;
    onChange([...value, offset].sort((a, b) => a - b));
  };
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <AppText variant="caption" muted>
        Lembretes
      </AppText>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: theme.spacing.sm,
        }}
      >
        {REMINDER_PRESETS.map(offset => {
          const selected = value.includes(offset);
          const disabled = !selected && value.length >= MAX_REMINDERS;
          return (
            <Pressable
              key={offset}
              onPress={() => toggle(offset)}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityState={{ selected, disabled }}
              accessibilityLabel={`Lembrete: ${reminderLabel(offset)}`}
              style={({ pressed }) => ({
                minHeight: 44,
                justifyContent: 'center',
                paddingHorizontal: theme.spacing.lg,
                borderRadius: theme.radius.pill,
                borderWidth: 1,
                borderColor: selected
                  ? theme.colors.accent
                  : theme.colors.border,
                backgroundColor: selected
                  ? theme.colors.accentSoft
                  : theme.colors.surface,
                opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
              })}
            >
              <AppText
                variant="caption"
                weight="600"
                color={selected ? theme.colors.accent : theme.colors.text}
              >
                {reminderLabel(offset)}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <AppText variant="caption" muted>
        Até 3 lembretes. Referência: horário da tarefa ou início da rotina.
      </AppText>
    </View>
  );
}
