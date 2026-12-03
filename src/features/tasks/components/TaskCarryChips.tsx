import { Pressable, View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';
import type { CarryPolicy, RecurrenceKind } from '../tasks.types';

interface Props {
  value: CarryPolicy;
  recurrence: RecurrenceKind;
  onChange: (policy: CarryPolicy) => void;
}

export function TaskCarryChips({ value, recurrence, onChange }: Props) {
  const theme = useAppTheme();
  const disabled = recurrence === 'none';
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <AppText variant="caption" muted>
        Se não for realizada
      </AppText>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: theme.spacing.sm,
        }}
      >
        <Chip
          label="Não realizada"
          selected={value === 'missed'}
          onPress={() => onChange('missed')}
        />
        <Chip
          label="Acumular"
          selected={value === 'accumulate'}
          disabled={disabled}
          onPress={() => onChange('accumulate')}
        />
      </View>
      {disabled ? (
        <AppText variant="caption" muted>
          Acumular exige uma recorrência ativa.
        </AppText>
      ) : value === 'accumulate' ? (
        <AppText variant="caption" muted>
          Acumula até ser feita (máx. 7 dias)
        </AppText>
      ) : null}
    </View>
  );
}

interface ChipProps {
  label: string;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
}

function Chip({ label, selected, disabled = false, onPress }: ChipProps) {
  const theme = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      accessibilityLabel={`Política: ${label}`}
      style={({ pressed }) => ({
        minHeight: 44,
        justifyContent: 'center',
        paddingHorizontal: theme.spacing.lg,
        borderRadius: theme.radius.pill,
        borderWidth: 1,
        borderColor: selected ? theme.colors.accent : theme.colors.border,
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
        {label}
      </AppText>
    </Pressable>
  );
}
