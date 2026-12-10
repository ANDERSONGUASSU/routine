import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { routine } from '../../../native/routine';
import type { PermissionStatus } from '../../../native/routine.types';
import type { PermissionKey } from '../settings.types';

type State = { status: PermissionStatus | null; loading: boolean };

const OPENERS: Record<PermissionKey, () => Promise<void>> = {
  accessibilityEnabled: () => routine.openAccessibilitySettings(),
  usageAccessGranted: () => routine.openAppDetails(),
  notificationsEnabled: () => routine.openNotificationSettings(),
  exactAlarmEnabled: () => routine.openExactAlarmSettings(),
  batteryOptimizationIgnored: () => routine.openBatterySettings(),
  autostart: () => routine.openAutostartSettings(),
};

export function usePermissionHealth() {
  const [state, setState] = useState<State>({ status: null, loading: true });

  const refresh = useCallback(async () => {
    setState(s => ({ ...s, loading: true }));
    const status = await routine.getPermissionStatus();
    setState({ status, loading: false });
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', next => {
      if (next === 'active') void refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  const open = useCallback(async (key: PermissionKey) => {
    await OPENERS[key]();
  }, []);

  return { ...state, refresh, open };
}
