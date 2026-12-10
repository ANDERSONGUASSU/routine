import { View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { Screen } from '../../../ui/components/Screen';
import { SectionHeader } from '../../../ui/components/SectionHeader';
import { useAppTheme } from '../../../ui/theme';
import { NotificationsSection } from '../../notifications';
import { PermissionHealthSection } from '../components/PermissionHealthSection';
import { SettingsLinkRow } from '../components/SettingsLinkRow';

export interface SettingsScreenProps {
  onOpenBlockedApps?: () => void;
}

export function SettingsScreen({ onOpenBlockedApps }: SettingsScreenProps) {
  const theme = useAppTheme();
  return (
    <Screen scroll>
      <SectionHeader title="Saúde do bloqueio" />
      <PermissionHealthSection />
      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader title="Bloqueio" />
        <SettingsLinkRow
          title="Apps bloqueados"
          description="Escolha o que fica bloqueado durante as rotinas"
          onPress={() => onOpenBlockedApps?.()}
        />
      </View>
      <View style={{ marginTop: theme.spacing.xl }}>
        <SectionHeader title="Notificações" />
        <NotificationsSection />
      </View>
      <AppText variant="caption" muted style={{ marginTop: theme.spacing.xl }}>
        Os lembretes são gerados no próprio aparelho e funcionam offline.
      </AppText>
    </Screen>
  );
}
