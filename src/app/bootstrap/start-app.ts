import { systemClock } from '../../core/clock';
import { createIdGenerator } from '../../core/ids';
import { createDataLayer, type DataLayer } from '../../data/data-layer';
import { createReconcileDeps } from '../../data/reconcile-deps';
import { reconcile } from '../../domain/routine/reconcile';
import { syncPolicySnapshot } from '../../features/blocking/lib/sync';
import { routine } from '../../native/routine';

async function boot(): Promise<DataLayer> {
  // Dynamic import keeps the native SQLite module out of the initial bundle path.
  const { openDatabase } = await import('../../data/sqlite/database');
  const driver = await openDatabase();
  const layer = createDataLayer({
    driver,
    clock: systemClock,
    ids: createIdGenerator(),
  });

  await layer.migrate();
  if (__DEV__) {
    await layer.seedDev();
  }
  await reconcile(systemClock.now(), createReconcileDeps(layer));
  await syncPolicySnapshot({
    clock: systemClock,
    repositories: layer.repositories,
    materializeDay: day => layer.materializer.materializeDay(day),
    bridge: routine,
  });
  return layer;
}

let pending: Promise<DataLayer> | null = null;

export function startApp(): Promise<DataLayer> {
  if (!pending) {
    pending = boot().catch(error => {
      pending = null;
      throw error;
    });
  }
  return pending;
}
