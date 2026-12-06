import { resyncAfterTimeChange } from '../../src/app/bootstrap/resync-time-change';
import { startApp } from '../../src/app/bootstrap/start-app';
import { syncNotifications } from '../../src/features/notifications/lib/sync';

jest.mock('../../src/app/bootstrap/start-app', () => ({
  startApp: jest.fn(async () => ({ id: 'data-layer' })),
}));
jest.mock('../../src/features/notifications/lib/sync', () => ({
  syncNotifications: jest.fn(async () => undefined),
}));

describe('resyncAfterTimeChange', () => {
  it('starts the data layer and resyncs notifications', async () => {
    const layer = { id: 'data-layer' };
    jest.mocked(startApp).mockResolvedValue(layer as never);

    await resyncAfterTimeChange();

    expect(startApp).toHaveBeenCalledTimes(1);
    expect(syncNotifications).toHaveBeenCalledWith(layer);
  });
});
