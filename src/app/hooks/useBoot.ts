import { useCallback, useEffect, useRef } from 'react';
import { appEvents } from '../../core/events';
import { useDashboardStore } from '../../features/dashboard/state/dashboard.store';
import { startApp } from '../bootstrap/start-app';

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Falha ao iniciar o app.';
}

export function useBoot() {
  const attempt = useRef(0);

  const start = useCallback(async () => {
    const current = attempt.current + 1;
    attempt.current = current;
    try {
      const layer = await startApp();
      if (attempt.current === current) {
        useDashboardStore.getState().setReady(layer);
      }
    } catch (error) {
      if (attempt.current === current) {
        useDashboardStore.getState().setError(messageOf(error));
      }
    }
  }, []);

  useEffect(() => {
    start();
    const unsubscribe = appEvents.on('reconciled', () =>
      useDashboardStore.getState().bump(),
    );
    return () => {
      attempt.current += 1;
      unsubscribe();
    };
  }, [start]);

  const retry = useCallback(() => {
    useDashboardStore.setState({ status: 'booting', error: null });
    start();
  }, [start]);

  return { retry };
}
