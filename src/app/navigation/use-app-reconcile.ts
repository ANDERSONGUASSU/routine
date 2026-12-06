import { useEffect } from 'react';
import { AppState } from 'react-native';
import type { DataLayer } from '../../data/data-layer';
import { resyncOnActive } from './resync-on-active';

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
          await resyncOnActive(layer, onReconciled);
        }
      },
    );

    return () => {
      subscription.remove();
    };
  }, [layer, onReconciled]);
}
