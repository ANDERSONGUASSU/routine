import { useEffect, useState } from 'react';
import type { AppCatalog } from '../blocking.types';

const iconCache = new Map<string, string | null>();
const inFlight = new Map<string, Promise<string | null>>();

function toDataUri(base64: string | null): string | null {
  if (!base64) return null;
  return `data:image/png;base64,${base64}`;
}

function loadIcon(
  catalog: AppCatalog,
  packageName: string,
): Promise<string | null> {
  const cached = iconCache.get(packageName);
  if (cached !== undefined) return Promise.resolve(cached);
  const pending = inFlight.get(packageName);
  if (pending) return pending;
  const promise = catalog
    .iconBase64(packageName)
    .then(value => {
      const uri = toDataUri(value);
      iconCache.set(packageName, uri);
      inFlight.delete(packageName);
      return uri;
    })
    .catch(() => {
      iconCache.set(packageName, null);
      inFlight.delete(packageName);
      return null;
    });
  inFlight.set(packageName, promise);
  return promise;
}

export function useAppIcon(
  catalog: AppCatalog,
  packageName: string,
): string | null {
  const [icon, setIcon] = useState<string | null>(
    () => iconCache.get(packageName) ?? null,
  );

  useEffect(() => {
    let active = true;
    void loadIcon(catalog, packageName).then(value => {
      if (active) setIcon(value);
    });
    return () => {
      active = false;
    };
  }, [catalog, packageName]);

  return icon;
}

export function _clearIconCacheForTests(): void {
  iconCache.clear();
  inFlight.clear();
}
