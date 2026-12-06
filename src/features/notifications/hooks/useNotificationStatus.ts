import { useCallback } from 'react';
import type {
  NotificationScheduler,
  NotificationStatus,
} from '../notifications.types';
import { useNotificationActions } from './useNotificationActions';
import { useStatusLoad } from './useStatusLoad';

export interface NotificationStatusApi {
  readonly status: NotificationStatus | null;
  readonly loading: boolean;
  readonly error: string | null;
  readonly sending: boolean;
  readonly testSent: boolean;
  refresh(): void;
  requestPermission(): Promise<boolean>;
  openSettings(): Promise<boolean>;
  sendTest(): Promise<boolean>;
}

export function useNotificationStatus(
  scheduler: NotificationScheduler,
): NotificationStatusApi {
  const { state, refresh } = useStatusLoad(scheduler);
  const actions = useNotificationActions(scheduler, refresh);

  const refreshNow = useCallback(() => {
    void refresh();
  }, [refresh]);

  return {
    status: state.status,
    loading: state.loading,
    error: actions.error ?? state.error,
    sending: actions.sending,
    testSent: actions.testSent,
    refresh: refreshNow,
    requestPermission: actions.requestPermission,
    openSettings: actions.openSettings,
    sendTest: actions.sendTest,
  };
}
