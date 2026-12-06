import type { NotificationStatusApi } from '../hooks/useNotificationStatus';
import type {
  NotificationStatus,
  NotificationStatusAction,
} from '../notifications.types';

type Handlers = Pick<
  NotificationStatusApi,
  'requestPermission' | 'openSettings'
>;

export function buildAction(
  status: NotificationStatus,
  handlers: Handlers,
): NotificationStatusAction | undefined {
  if (status.permission === 'denied') {
    return { label: 'Ajustes', onPress: () => void handlers.openSettings() };
  }
  if (status.permission === 'not-determined') {
    return {
      label: 'Permitir',
      onPress: () => void handlers.requestPermission(),
    };
  }
  return undefined;
}
