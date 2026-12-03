import { appEvents } from '../core/events';
import type { ReconcileDeps } from '../domain/routine/reconcile';
import type { DataLayer } from './data-layer';
import { createCloseInstance } from './routines/close-instance';

export function createReconcileDeps(layer: DataLayer): ReconcileDeps {
  const { repositories, materializer, clock, ids } = layer;
  const close = createCloseInstance({
    occurrences: repositories.occurrences,
    tasks: repositories.tasks,
    instances: repositories.instances,
    settings: repositories.settings,
    materialize: day => materializer.materializeDay(day),
    clock,
    ids,
  });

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
    closeInstance: (instance, next) => close.close(instance, next),
    onReconciled: info => appEvents.emit('reconciled', info),
  };
}
