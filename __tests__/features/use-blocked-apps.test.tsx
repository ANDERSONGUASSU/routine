import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import type { DataLayer } from '../../src/data/data-layer';
import type {
  AppCatalog,
  AppCatalogEntry,
} from '../../src/features/blocking/blocking.types';
import {
  useBlockedApps,
  type BlockedAppsApi,
} from '../../src/features/blocking/hooks/useBlockedApps';

const APPS: AppCatalogEntry[] = [
  { packageName: 'com.a.app', label: 'A', isSystem: false },
  { packageName: 'com.b.app', label: 'B', isSystem: false },
];

function firstApp(): AppCatalogEntry {
  const app = APPS[0];
  if (!app) throw new Error('app ausente');
  return app;
}

function createLayer(blocked: string[] = []) {
  return {
    clock: { now: () => 1000 },
    repositories: {
      blockedApps: {
        listBlockedApps: jest.fn(async () =>
          blocked.map(p => ({
            packageName: p,
            label: p,
            enabled: true,
            scope: 'all',
            createdAt: 1,
          })),
        ),
        upsertBlockedApp: jest.fn(async () => undefined),
      },
    },
  } as unknown as DataLayer;
}

const catalog: AppCatalog = {
  listApps: async () => APPS,
  iconBase64: async () => null,
};

function Probe({
  layer,
  onPolicyChanged,
  onApi,
}: {
  layer: DataLayer;
  onPolicyChanged: () => Promise<void>;
  onApi: (a: BlockedAppsApi) => void;
}) {
  onApi(useBlockedApps(layer, catalog, onPolicyChanged));
  return null;
}

async function renderHook(
  layer: DataLayer,
  onPolicyChanged = jest.fn(async () => undefined),
) {
  const holder: { api: BlockedAppsApi | null } = { api: null };
  await act(async () => {
    ReactTestRenderer.create(
      <Probe
        layer={layer}
        onPolicyChanged={onPolicyChanged}
        onApi={a => (holder.api = a)}
      />,
    );
  });
  return {
    api: () => {
      if (!holder.api) throw new Error('API não capturada');
      return holder.api;
    },
    onPolicyChanged,
  };
}

describe('useBlockedApps', () => {
  it('deve carregar apps e marcar bloqueados quando listBlockedApps retorna enabled', async () => {
    const { api } = await renderHook(createLayer(['com.a.app']));
    expect(api().apps).toEqual(APPS);
    expect(api().isBlocked('com.a.app')).toBe(true);
    expect(api().isBlocked('com.b.app')).toBe(false);
    expect(api().loading).toBe(false);
  });

  it('deve persistir enabled=true e chamar onPolicyChanged quando toggle de app desbloqueado', async () => {
    const layer = createLayer([]);
    const { api, onPolicyChanged } = await renderHook(layer);
    await act(async () => {
      api().toggle(firstApp());
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(
      layer.repositories.blockedApps.upsertBlockedApp,
    ).toHaveBeenCalledWith({
      packageName: 'com.a.app',
      label: 'A',
      enabled: true,
      scope: 'all',
      createdAt: 1000,
    });
    expect(onPolicyChanged).toHaveBeenCalledTimes(1);
    expect(api().isBlocked('com.a.app')).toBe(true);
  });

  it('deve persistir enabled=false quando toggle de app bloqueado', async () => {
    const layer = createLayer(['com.a.app']);
    const { api } = await renderHook(layer);
    await act(async () => {
      api().toggle(firstApp());
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(
      layer.repositories.blockedApps.upsertBlockedApp,
    ).toHaveBeenCalledWith({
      packageName: 'com.a.app',
      label: 'A',
      enabled: false,
      scope: 'all',
      createdAt: 1000,
    });
    expect(api().isBlocked('com.a.app')).toBe(false);
  });

  it('deve reverter e expor erro quando upsert falha', async () => {
    const layer = createLayer([]);
    (
      layer.repositories.blockedApps.upsertBlockedApp as jest.Mock
    ).mockRejectedValueOnce(new Error('db'));
    const { api, onPolicyChanged } = await renderHook(layer);
    await act(async () => {
      api().toggle(firstApp());
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(api().isBlocked('com.a.app')).toBe(false);
    expect(api().error).toBe('Não foi possível salvar. Tente novamente.');
    expect(onPolicyChanged).not.toHaveBeenCalled();
  });
});
