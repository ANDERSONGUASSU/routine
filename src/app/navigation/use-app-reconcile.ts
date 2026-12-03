import { useEffect } from 'react';
import { AppState } from 'react-native';
import { reconcile } from '../../domain/routine/reconcile';
import { createReconcileDeps } from '../../data/reconcile-deps';
import type { DataLayer } from '../../data/data-layer';

export function useAppReconcile(
  layer: DataLayer | null,
  onReconciled: () => void,
): void {
  useEffect(() => {
    if (!layer) return;

    const subscription = AppState.addEventListener(
      'change',
      async nextState => {
        if (nextState === 'active') {
          try {
            await reconcile(layer.clock.now(), createReconcileDeps(layer));
            onReconciled();
          } catch {
            // Falha silenciosa — o usuário vê o estado ao reabrir
          }
        }
      },
    );

    return () => {
      subscription.remove();
    };
  }, [layer, onReconciled]);
}
