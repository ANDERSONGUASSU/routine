import { useCallback, useEffect, useState } from 'react';
import type { DataLayer } from '../../../data/data-layer';
import type { NotificationPreferences } from '../../../data/notifications/preferences.repository';
import { syncNotifications } from '../lib/sync';

type BooleanPreference = Exclude<
  keyof NotificationPreferences,
  'defaultOffsets'
>;

export function useNotificationPreferences(layer: DataLayer | null) {
  const [preferences, setPreferences] =
    useState<NotificationPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!layer) {
      setPreferences(null);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    void layer.repositories.notificationPreferences.get().then(
      value => {
        if (active) setPreferences(value);
        if (active) setLoading(false);
      },
      () => {
        if (active) setError('Não foi possível carregar as preferências.');
        if (active) setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, [layer]);

  const save = useCallback(
    async (values: Partial<NotificationPreferences>, resync: boolean) => {
      if (!layer || !preferences) return;
      const previous = preferences;
      setPreferences({ ...previous, ...values });
      setError(null);
      try {
        await layer.repositories.notificationPreferences.set(
          values,
          layer.clock.now(),
        );
      } catch {
        setPreferences(previous);
        setError('Não foi possível salvar as preferências.');
        return;
      }
      if (resync) void syncNotifications(layer).catch(() => undefined);
    },
    [layer, preferences],
  );

  const update = useCallback(
    (key: BooleanPreference, value: boolean) => save({ [key]: value }, true),
    [save],
  );
  const updateDefaultOffsets = useCallback(
    (value: number[]) => save({ defaultOffsets: value }, false),
    [save],
  );

  return { preferences, loading, error, update, updateDefaultOffsets };
}
