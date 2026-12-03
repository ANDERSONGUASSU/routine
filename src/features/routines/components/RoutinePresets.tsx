import { Pressable, View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { Badge } from '../../../ui/components/Badge';
import { useAppTheme } from '../../../ui/theme';
import { ROUTINE_PRESETS, type RoutinePreset } from '../lib/presets';
import { crossesMidnight, formatMinutes } from '../lib/window';

interface Props {
  onSelect: (preset: RoutinePreset) => void;
}

export function RoutinePresets({ onSelect }: Props) {
  const theme = useAppTheme();
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <AppText variant="caption" muted>
        Presets
      </AppText>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: theme.spacing.sm,
        }}
      >
        {ROUTINE_PRESETS.map(preset => (
          <PresetChip
            key={preset.id}
            preset={preset}
            onPress={() => onSelect(preset)}
          />
        ))}
      </View>
    </View>
  );
}

function PresetChip({
  preset,
  onPress,
}: {
  preset: RoutinePreset;
  onPress: () => void;
}) {
  const theme = useAppTheme();
  const label = `${formatMinutes(preset.startMin)}–${formatMinutes(
    preset.endMin,
  )}`;
  const crosses = crossesMidnight(preset.startMin, preset.endMin);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Usar preset ${preset.name}, ${label}`}
      style={({ pressed }) => ({
        minHeight: 44,
        justifyContent: 'center',
        gap: 2,
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.xs,
        borderRadius: theme.radius.md,
        backgroundColor: theme.colors.accentSoft,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <AppText variant="caption" weight="600" color={theme.colors.accent}>
        {preset.name}
      </AppText>
      <AppText variant="caption" muted>
        {label}
      </AppText>
      {crosses ? <Badge label="Atravessa a meia-noite" tone="warning" /> : null}
    </Pressable>
  );
}
