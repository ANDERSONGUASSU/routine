import type { AppCatalogEntry } from '../blocking.types';

function fold(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterApps(
  apps: readonly AppCatalogEntry[],
  query: string,
): AppCatalogEntry[] {
  const needle = fold(query);
  if (needle === '') return [...apps];
  return apps.filter(app => {
    return (
      fold(app.label).includes(needle) || fold(app.packageName).includes(needle)
    );
  });
}
