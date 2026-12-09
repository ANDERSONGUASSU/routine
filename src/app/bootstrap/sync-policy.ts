import type { DataLayer } from '../../data/data-layer';
import { syncPolicySnapshot } from '../../features/blocking/lib/sync';
import { routine } from '../../native/routine';

export async function syncPolicy(layer: DataLayer): Promise<void> {
  await syncPolicySnapshot({
    clock: layer.clock,
    repositories: layer.repositories,
    materializeDay: day => layer.materializer.materializeDay(day),
    bridge: routine,
  });
}
