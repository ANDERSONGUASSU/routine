import { AppText } from '../../../ui/components/AppText';
import { Screen } from '../../../ui/components/Screen';
import { SectionHeader } from '../../../ui/components/SectionHeader';
import { useAppTheme } from '../../../ui/theme';
import { NotificationsSection } from '../../notifications';

export function SettingsScreen() {
  const theme = useAppTheme();
  return (
    <Screen scroll>
      <SectionHeader title="Notificações" />
      <NotificationsSection />
      <AppText variant="caption" muted style={{ marginTop: theme.spacing.xl }}>
        Os lembretes são gerados no próprio aparelho e funcionam offline.
      </AppText>
    </Screen>
  );
}
