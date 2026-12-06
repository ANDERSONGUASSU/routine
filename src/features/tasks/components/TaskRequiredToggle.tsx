import { Switch, View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';

interface Props {
  value: boolean;
  onChange: (value: boolean) => void;
}

export function TaskRequiredToggle({ value, onChange }: Props) {
  const theme = useAppTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 44,
        gap: theme.spacing.sm,
      }}
    >
      <View style={{ flex: 1 }}>
        <AppText weight="600">Obrigatória</AppText>
        <AppText variant="caption" muted>
          Precisa ser feita para liberar a rotina.
        </AppText>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel="Tarefa obrigatória"
        accessibilityRole="switch"
      />
    </View>
  );
}
