import { View } from 'react-native';
import { Lock } from 'lucide-react-native';
import { AppText } from '../../../ui/components/AppText';
import { Badge } from '../../../ui/components/Badge';
import { Card } from '../../../ui/components/Card';
import { useAppTheme } from '../../../ui/theme';

export function BlockingStatusCard() {
  const theme = useAppTheme();
  return (
    <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: theme.radius.md,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.colors.surfaceAlt,
        }}
      >
        <Lock size={22} color={theme.colors.accent} />
      </View>
      <View style={{ flex: 1, marginLeft: theme.spacing.md, gap: 2 }}>
        <AppText weight="600">Bloqueio de apps</AppText>
        <AppText variant="caption" muted>
          Permissões e apps bloqueados chegam na Fase 4.
        </AppText>
      </View>
      <Badge label="Em breve" />
    </Card>
  );
}
