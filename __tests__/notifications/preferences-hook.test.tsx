import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import type { DataLayer } from '../../src/data/data-layer';
import { syncNotifications } from '../../src/features/notifications/lib/sync';
import { useNotificationPreferences } from '../../src/features/notifications/hooks/useNotificationPreferences';

jest.mock('../../src/features/notifications/lib/sync', () => ({
  syncNotifications: jest.fn(async () => undefined),
}));

function Probe({
  layer,
  onApi,
}: {
  layer: DataLayer;
  onApi: (api: ReturnType<typeof useNotificationPreferences>) => void;
}) {
  onApi(useNotificationPreferences(layer));
  return null;
}

describe('useNotificationPreferences', () => {
  it('persists switch changes and resyncs without resyncing default offsets', async () => {
    const repository = {
      get: jest.fn(async () => ({ enabled: true })),
      set: jest.fn(async () => undefined),
    };
    const layer = {
      clock: { now: () => 77 },
      repositories: { notificationPreferences: repository },
    } as unknown as DataLayer;
    const holder: {
      api: ReturnType<typeof useNotificationPreferences> | null;
    } = { api: null };
    await act(async () => {
      ReactTestRenderer.create(
        <Probe layer={layer} onApi={api => (holder.api = api)} />,
      );
    });
    const api = () => {
      if (!holder.api) throw new Error('API não capturada');
      return holder.api;
    };

    await act(async () => api().update('routineStartEnabled', false));
    expect(repository.set).toHaveBeenCalledWith(
      { routineStartEnabled: false },
      77,
    );
    expect(syncNotifications).toHaveBeenCalledWith(layer);
  });
});
