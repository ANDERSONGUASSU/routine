import { Pressable, View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';
import type { PermissionItem } from '../settings.types';

type Props = {
  item: PermissionItem;
  ok: boolean | null;
  onPress: () => void;
};

function statusLabel(ok: boolean | null): string {
  if (ok === null) return 'Verificar no MIUI';
  return ok ? 'Ativo' : 'Pendente';
}

export function PermissionRow({ item, ok, onPress }: Props) {
  const theme = useAppTheme();
  const color =
    ok === null
      ? theme.colors.muted
      : ok
      ? theme.colors.success
      : theme.colors.warning;
  return (
    <View
      style={{
        paddingVertical: theme.spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
        gap: 4,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <AppText weight="600">{item.title}</AppText>
        <AppText variant="caption" color={color} weight="600">
          {statusLabel(ok)}
        </AppText>
      </View>
      <AppText variant="caption" muted>
        {item.description}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.actionLabel}: ${item.title}`}
        onPress={onPress}
        hitSlop={8}
        style={{ alignSelf: 'flex-start', paddingVertical: 4 }}
      >
        <AppText variant="caption" color={theme.colors.accent} weight="600">
          {item.actionLabel}
        </AppText>
      </Pressable>
    </View>
  );
}
