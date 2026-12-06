import { useCallback, useState } from 'react';
import type { NotificationScheduler } from '../notifications.types';
import { runTestNotification } from './run-test-notification';
import { useActionRunner } from './useActionRunner';
import { useMounted } from './useMounted';

const PERMISSION_ERROR = 'Não foi possível pedir a permissão.';
const SETTINGS_ERROR = 'Não foi possível abrir os ajustes.';

export interface NotificationActions {
  readonly sending: boolean;
  readonly testSent: boolean;
  readonly error: string | null;
  requestPermission(): Promise<boolean>;
  openSettings(): Promise<boolean>;
  sendTest(): Promise<boolean>;
}

export function useNotificationActions(
  scheduler: NotificationScheduler,
  refresh: () => Promise<void>,
): NotificationActions {
  const mounted = useMounted();
  const [sending, setSending] = useState(false);
  const [testSent, setTestSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = useActionRunner(mounted, setError);

  const requestPermission = useCallback(async () => {
    const done = await run(
      () => scheduler.requestPermission(),
      PERMISSION_ERROR,
    );
    await refresh();
    return done;
  }, [refresh, run, scheduler]);

  const openSettings = useCallback(
    () => run(() => scheduler.openSettings(), SETTINGS_ERROR),
    [run, scheduler],
  );

  const sendTest = useCallback(
    () =>
      runTestNotification(
        run,
        () => scheduler.sendTest(),
        mounted,
        setSending,
        setTestSent,
      ),
    [mounted, run, scheduler],
  );

  return {
    sending,
    testSent,
    error,
    requestPermission,
    openSettings,
    sendTest,
  };
}
