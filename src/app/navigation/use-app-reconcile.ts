import { useCallback, useEffect } from 'react';
import { AppState } from 'react-native';
import { reconcile } from '../../domain/routine/reconcile';
import { createReconcileDeps } from '../../data/reconcile-deps';
import type { DataLayer } from '../../data/data-layer';
import { syncPolicy } from '../bootstrap/sync-policy';

export function useAppReconcile(
  layer: DataLayer | null,
  onReconciled: () => void,
): () => Promise<void> {
  const resync = useCallback(async () => {
    if (!layer) return;
    try {
      await reconcile(layer.clock.now(), createReconcileDeps(layer));
      await syncPolicy(layer);
      onReconciled();
    } catch {
      // Falha silenciosa — o usuário vê o estado ao reabrir
    }
  }, [layer, onReconciled]);

  useEffect(() => {
    if (!layer) return;

    const subscription = AppState.addEventListener('change', nextState => {
      if (nextState === 'active' || nextState === 'background') {
        void resync();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [layer, resync]);

  return resync;
}
