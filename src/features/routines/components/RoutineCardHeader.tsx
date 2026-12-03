import { Switch, View } from 'react-native';
import type { Routine } from '../../../domain/routine/types';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';
import { formatMinutes } from '../lib/window';

interface Props {
  routine: Routine;
  onToggle: (routine: Routine, enabled: boolean) => Promise<void>;
}

export function RoutineCardHeader({ routine, onToggle }: Props) {
  const theme = useAppTheme();
  const windowLabel = `${formatMinutes(routine.startMin)}–${formatMinutes(
    routine.endMin,
  )}`;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ flex: 1, gap: theme.spacing.xs }}>
        <AppText weight="600">{routine.name}</AppText>
        <AppText variant="caption" muted>
          {windowLabel}
        </AppText>
      </View>
      <View style={{ minHeight: 44, justifyContent: 'center' }}>
        <Switch
          value={routine.enabled}
          onValueChange={value => void onToggle(routine, value)}
          accessibilityLabel={`Ativar ${routine.name}`}
          accessibilityRole="switch"
        />
      </View>
    </View>
  );
}
