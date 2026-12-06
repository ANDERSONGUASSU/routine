import type { DataLayer } from '../../data/data-layer';
import { createReconcileDeps } from '../../data/reconcile-deps';
import { reconcile } from '../../domain/routine/reconcile';
import { syncNotifications } from '../../features/notifications/lib/sync';

export async function resyncOnActive(
  layer: DataLayer,
  onReconciled: () => void,
): Promise<void> {
  try {
    await reconcile(layer.clock.now(), createReconcileDeps(layer));
  } catch {
    return;
  }
  try {
    await syncNotifications(layer);
  } catch {
    // Notification sync must not block dashboard refresh.
  }
  onReconciled();
}
