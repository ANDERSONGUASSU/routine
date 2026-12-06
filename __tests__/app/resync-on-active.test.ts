import type { DataLayer } from '../../src/data/data-layer';
import { createReconcileDeps } from '../../src/data/reconcile-deps';
import { reconcile } from '../../src/domain/routine/reconcile';
import { syncNotifications } from '../../src/features/notifications/lib/sync';
import { resyncOnActive } from '../../src/app/navigation/resync-on-active';

jest.mock('../../src/data/reconcile-deps', () => ({
  createReconcileDeps: jest.fn(() => ({})),
}));
jest.mock('../../src/domain/routine/reconcile', () => ({
  reconcile: jest.fn(async () => undefined),
}));
jest.mock('../../src/features/notifications/lib/sync', () => ({
  syncNotifications: jest.fn(async () => undefined),
}));

describe('resyncOnActive', () => {
  it('reconciles before syncing and refreshes the dashboard', async () => {
    const layer = { clock: { now: () => 123 } } as DataLayer;
    const onReconciled = jest.fn();

    await resyncOnActive(layer, onReconciled);

    expect(createReconcileDeps).toHaveBeenCalledWith(layer);
    expect(reconcile).toHaveBeenCalledWith(123, {});
    expect(jest.mocked(reconcile).mock.invocationCallOrder[0]).toBeLessThan(
      jest.mocked(syncNotifications).mock.invocationCallOrder[0]!,
    );
    expect(onReconciled).toHaveBeenCalledTimes(1);
  });

  it('refreshes the dashboard even when notification sync fails', async () => {
    jest.mocked(syncNotifications).mockRejectedValueOnce(new Error('offline'));
    const onReconciled = jest.fn();

    await resyncOnActive(
      { clock: { now: () => 123 } } as DataLayer,
      onReconciled,
    );

    expect(onReconciled).toHaveBeenCalledTimes(1);
  });
});
