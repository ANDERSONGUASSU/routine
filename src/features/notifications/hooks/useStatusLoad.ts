import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import type {
  NotificationScheduler,
  NotificationStatus,
} from '../notifications.types';
import { useMounted } from './useMounted';

export interface StatusLoadState {
  readonly status: NotificationStatus | null;
  readonly loading: boolean;
  readonly error: string | null;
}

export interface StatusLoad {
  state: StatusLoadState;
  refresh: () => Promise<void>;
}

export const LOAD_ERROR = 'Não foi possível verificar as notificações.';

const INITIAL: StatusLoadState = { status: null, loading: true, error: null };

export function useStatusLoad(scheduler: NotificationScheduler): StatusLoad {
  const [state, setState] = useState<StatusLoadState>(INITIAL);
  const mounted = useMounted();

  const update = useCallback(
    (next: (prev: StatusLoadState) => StatusLoadState) => {
      if (mounted.current) setState(next);
    },
    [mounted],
  );

  const refresh = useCallback(async () => {
    update(prev => ({ ...prev, loading: true }));
    try {
      await scheduler.ensureChannels();
      const status = await scheduler.getStatus();
      update(() => ({ status, loading: false, error: null }));
    } catch {
      update(prev => ({ ...prev, loading: false, error: LOAD_ERROR }));
    }
  }, [scheduler, update]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', next => {
      if (next === 'active') void refresh();
    });
    return () => subscription.remove();
  }, [refresh]);

  return { state, refresh };
}
