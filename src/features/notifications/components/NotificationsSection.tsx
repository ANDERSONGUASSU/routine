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

export function NotificationsSection() {
  const theme = useAppTheme();
  const api = useNotificationStatus(notificationScheduler);

  if (!api.status) {
    return (
      <NotificationStatusFallback
        loading={api.loading}
        error={api.error}
        onRetry={api.refresh}
      />
    );
  }

  return (
    <View style={{ gap: theme.spacing.lg }}>
      <View>
        <NotificationStatusRow
          model={describePermission(api.status.permission)}
          action={buildAction(api.status, api)}
        />
        <NotificationStatusRow model={describeAlarm(api.status.alarm)} />
        <NotificationStatusRow model={describeBattery(api.status.battery)} />
      </View>
      <NotificationTestButton
        sending={api.sending}
        sent={api.testSent}
        error={api.error}
        onPress={() => void api.sendTest()}
      />
    </View>
  );
}
