import { View } from 'react-native';
import { useAppTheme } from '../../../ui/theme';
import { useNotificationStatus } from '../hooks/useNotificationStatus';
import { notificationScheduler } from '../lib/notify-kit';
import { buildAction } from '../lib/status-actions';
import {
  describeAlarm,
  describeBattery,
  describePermission,
} from '../lib/status-descriptions';
import { NotificationStatusFallback } from './NotificationStatusFallback';
import { NotificationStatusRow } from './NotificationStatusRow';
import { NotificationTestButton } from './NotificationTestButton';
import { NotificationPreferencesControls } from './NotificationPreferencesControls';
import type { DataLayer } from '../../../data/data-layer';

export function NotificationsSection({ layer }: { layer: DataLayer | null }) {
  const theme = useAppTheme();
  const api = useNotificationStatus(notificationScheduler);

  return (
    <View style={{ gap: theme.spacing.lg }}>
      <View>
        {api.status ? (
          <>
            <NotificationStatusRow
              model={describePermission(api.status.permission)}
              action={buildAction(api.status, api)}
            />
            <NotificationStatusRow model={describeAlarm(api.status.alarm)} />
            <NotificationStatusRow
              model={describeBattery(api.status.battery)}
            />
          </>
        ) : (
          <NotificationStatusFallback
            loading={api.loading}
            error={api.error}
            onRetry={api.refresh}
          />
        )}
      </View>
      <NotificationPreferencesControls layer={layer} />
      <NotificationTestButton
        sending={api.sending}
        sent={api.testSent}
        error={api.error}
        onPress={() => void api.sendTest()}
      />
    </View>
  );
}
