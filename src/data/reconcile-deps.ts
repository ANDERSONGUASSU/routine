import { appEvents } from '../core/events';
import type { ReconcileDeps } from '../domain/routine/reconcile';
import type { DataLayer } from './data-layer';

export function createReconcileDeps(layer: DataLayer): ReconcileDeps {
  const { repositories, materializer, clock } = layer;

  return {
    materialize: day => materializer.materializeDay(day),
    getLastReconciledDate: () => repositories.settings.getLastReconciledDate(),
    setLastReconciledDate: day =>
      repositories.settings.setLastReconciledDate(day, clock.now()),
    listInstances: day => repositories.instances.listInstancesByDate(day),
    countRequiredPending: id =>
      repositories.occurrences.countRequiredPending(id),
    saveInstanceState: (id, state, now) =>
      repositories.instances.updateInstanceState(id, state, now),
    onReconciled: info => appEvents.emit('reconciled', info),
  };
}
