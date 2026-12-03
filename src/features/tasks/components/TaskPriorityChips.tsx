import { Pressable, View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';
import { PRIORITY_OPTIONS } from '../lib/task-labels';
import type { TaskPriority } from '../tasks.types';

interface Props {
  value: TaskPriority;
  onChange: (priority: TaskPriority) => void;
}

export function TaskPriorityChips({ value, onChange }: Props) {
  const theme = useAppTheme();
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <AppText variant="caption" muted>
        Prioridade
      </AppText>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: theme.spacing.sm,
        }}
      >
        {PRIORITY_OPTIONS.map(option => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`Prioridade ${option.label}`}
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
