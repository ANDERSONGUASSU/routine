import { filterApps } from '../../src/features/blocking/lib/filter-apps';
import type { AppCatalogEntry } from '../../src/features/blocking/blocking.types';

function makeApp(overrides: Partial<AppCatalogEntry>): AppCatalogEntry {
  return {
    packageName: 'com.example.app',
    label: 'Example',
    isSystem: false,
    ...overrides,
  };
}

const APPS: AppCatalogEntry[] = [
  makeApp({ packageName: 'com.android.settings', label: 'Configurações' }),
  makeApp({ packageName: 'com.google.youtube', label: 'YouTube' }),
  makeApp({ packageName: 'com.whatsapp', label: 'WhatsApp' }),
];

describe('filterApps', () => {
  it('deve devolver copia na mesma ordem quando query vazia ou whitespace', () => {
    expect(filterApps(APPS, '')).toEqual(APPS);
    expect(filterApps(APPS, '   ')).toEqual(APPS);
    const result = filterApps(APPS, '');
    expect(result).not.toBe(APPS);
  });

  it('deve filtrar por label sem diferenciar maiusculas e acento', () => {
    const result = filterApps(APPS, 'configuracoes');
    expect(result).toEqual([APPS[0]]);
    expect(filterApps(APPS, 'YOUTUBE').map(a => a.packageName)).toEqual([
      'com.google.youtube',
    ]);
  });

  it('deve filtrar por packageName quando query combina com pacote', () => {
    const result = filterApps(APPS, 'whats');
    expect(result.map(a => a.packageName)).toEqual(['com.whatsapp']);
  });

  it('deve devolver vazio quando nao ha correspondencia', () => {
    expect(filterApps(APPS, 'nao-existe')).toEqual([]);
  });
});
