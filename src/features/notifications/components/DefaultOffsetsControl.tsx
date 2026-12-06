import { Pressable, View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';

const OPTIONS = [0, 5, 10, 15, 30];

interface Props {
  value: number[];
  disabled: boolean;
  onChange: (value: number[]) => void;
}

export function DefaultOffsetsControl({ value, disabled, onChange }: Props) {
  const theme = useAppTheme();
  const toggle = (offset: number) => {
    const selected = value.includes(offset);
    if (!selected && value.length >= 3) return;
    onChange(
      selected ? value.filter(item => item !== offset) : [...value, offset],
    );
  };

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <View>
        <AppText weight="600">Antecedência padrão</AppText>
        <AppText variant="caption" muted>
          Sugestão inicial para novas tarefas. Selecione até três.
        </AppText>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {OPTIONS.map(offset => {
          const selected = value.includes(offset);
          return (
            <Pressable
              key={offset}
              disabled={disabled}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selected, disabled }}
              accessibilityLabel={offset === 0 ? 'No horário' : `${offset} min`}
              onPress={() => toggle(offset)}
              style={{
                minHeight: 44,
                minWidth: 64,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 10,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: selected
                  ? theme.colors.accent
                  : theme.colors.border,
                backgroundColor: selected ? theme.colors.accent : 'transparent',
                opacity: disabled ? 0.5 : 1,
              }}
            >
              <AppText
                color={selected ? theme.colors.surface : theme.colors.text}
              >
                {offset === 0 ? 'No horário' : `${offset} min`}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
