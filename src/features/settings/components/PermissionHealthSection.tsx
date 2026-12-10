import { View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { Button } from '../../../ui/components/Button';
import { useAppTheme } from '../../../ui/theme';
import { usePermissionHealth } from '../hooks/use-permission-health';
import { PERMISSION_ITEMS, isPermissionOk } from '../settings.types';
import { PermissionRow } from './PermissionRow';

export function PermissionHealthSection() {
  const theme = useAppTheme();
  const { status, loading, refresh, open } = usePermissionHealth();
  const accessibilityOff = status !== null && !status.accessibilityEnabled;

  return (
    <View style={{ gap: theme.spacing.sm }}>
      {accessibilityOff ? (
        <View
          style={{
            backgroundColor: theme.colors.surfaceAlt,
            borderWidth: 1,
            borderColor: theme.colors.warning,
            borderRadius: theme.radius.md,
            padding: theme.spacing.md,
            gap: 4,
          }}
        >
          <AppText weight="700" color={theme.colors.warning}>
            Acessibilidade desativada
          </AppText>
          <AppText variant="caption" muted>
            O bloqueio não consegue detectar apps. Reative para voltar a
            bloquear.
          </AppText>
        </View>
      ) : null}
      <AppText variant="caption" muted>
        No Xiaomi/MIUI, mantenha acessibilidade, bateria sem restrições e início
        automático ativos para o bloqueio funcionar após reiniciar.
      </AppText>
      <View>
        {PERMISSION_ITEMS.map(item => (
          <PermissionRow
            key={item.key}
            item={item}
            ok={isPermissionOk(item.key, status)}
            onPress={() => void open(item.key)}
          />
        ))}
      </View>
      <Button
        label={loading ? 'Verificando...' : 'Atualizar status'}
        variant="ghost"
        onPress={() => void refresh()}
        disabled={loading}
      />
    </View>
  );
}
