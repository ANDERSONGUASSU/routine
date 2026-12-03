import { Pressable, View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';
import { RECURRENCE_OPTIONS } from '../lib/task-recurrence';
import type { RecurrenceKind } from '../tasks.types';

interface Props {
  value: RecurrenceKind;
  onChange: (kind: RecurrenceKind) => void;
}

export function TaskRecurrenceChips({ value, onChange }: Props) {
  const theme = useAppTheme();
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <AppText variant="caption" muted>
        Recorrência
      </AppText>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: theme.spacing.sm,
        }}
      >
        {RECURRENCE_OPTIONS.map(option => {
          const selected = option.id === value;
          return (
            <Pressable
              key={option.id}
              onPress={() => onChange(option.id)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`Recorrência: ${option.label}`}
              style={({ pressed }) => ({
                minHeight: 44,
                justifyContent: 'center',
                paddingHorizontal: theme.spacing.md,
                borderRadius: theme.radius.pill,
                borderWidth: 1,
                borderColor: selected
                  ? theme.colors.accent
                  : theme.colors.border,
                backgroundColor: selected
                  ? theme.colors.accentSoft
                  : theme.colors.surface,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <AppText
                variant="caption"
                weight="600"
                color={selected ? theme.colors.accent : theme.colors.text}
              >
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
