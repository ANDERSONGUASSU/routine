import { useCallback, useEffect, useMemo, useState } from 'react';
import type { DataLayer } from '../../../data/data-layer';
import type { AppCatalog, AppCatalogEntry } from '../blocking.types';

export interface BlockedAppsApi {
  apps: readonly AppCatalogEntry[];
  isBlocked(pkg: string): boolean;
  loading: boolean;
  error: string | null;
  saving: boolean;
  query: string;
  setQuery(q: string): void;
  refresh(): void;
  toggle(app: AppCatalogEntry): void;
}

const LOAD_ERROR = 'Não foi possível carregar os apps instalados.';
const SAVE_ERROR = 'Não foi possível salvar. Tente novamente.';

export function useBlockedApps(
  layer: DataLayer,
  catalog: AppCatalog,
  onPolicyChanged: () => Promise<void>,
): BlockedAppsApi {
  const [apps, setApps] = useState<readonly AppCatalogEntry[]>([]);
  const [blocked, setBlocked] = useState<ReadonlySet<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [catalogApps, blockedApps] = await Promise.all([
        catalog.listApps(),
        layer.repositories.blockedApps.listBlockedApps(),
      ]);
      setApps(catalogApps);
      setBlocked(
        new Set(blockedApps.filter(a => a.enabled).map(a => a.packageName)),
      );
    } catch {
      setError(LOAD_ERROR);
    } finally {
      setLoading(false);
    }
  }, [catalog, layer.repositories.blockedApps]);

  useEffect(() => {
    void load();
  }, [load]);

  const isBlocked = useCallback((pkg: string) => blocked.has(pkg), [blocked]);

  const toggle = useCallback(
    (app: AppCatalogEntry) => {
      const nextEnabled = !blocked.has(app.packageName);
      const previous = blocked;
      const next = new Set(blocked);
      if (nextEnabled) next.add(app.packageName);
      else next.delete(app.packageName);
      setBlocked(next);
      setSaving(true);
      void (async () => {
        try {
          await layer.repositories.blockedApps.upsertBlockedApp({
            packageName: app.packageName,
            label: app.label,
            enabled: nextEnabled,
            scope: 'all',
            createdAt: layer.clock.now(),
          });
          await onPolicyChanged();
        } catch {
          setBlocked(previous);
          setError(SAVE_ERROR);
        } finally {
          setSaving(false);
        }
      })();
    },
    [blocked, layer, onPolicyChanged],
  );

  const refresh = useCallback(() => {
    void load();
  }, [load]);

  return useMemo(
    () => ({
      apps,
      isBlocked,
      loading,
      error,
      saving,
      query,
      setQuery,
      refresh,
      toggle,
    }),
    [apps, isBlocked, loading, error, saving, query, refresh, toggle],
  );
}
