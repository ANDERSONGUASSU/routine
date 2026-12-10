import type { InstalledApp } from '../../src/native/NativeRoutine';
import { createRoutineBridge } from '../../src/native/routine';

const INSTALLED: InstalledApp[] = [
  { packageName: 'com.a.app', label: 'A', isSystem: false },
];

describe('createRoutineBridge apps quando o nativo está ausente', () => {
  it('deve devolver fallback de apps quando métodos ausentes', async () => {
    const bridge = createRoutineBridge(null);
    await expect(bridge.listInstalledApps()).resolves.toEqual([]);
    await expect(bridge.getAppIcon('com.a.app')).resolves.toBeNull();
    await expect(createRoutineBridge({}).listInstalledApps()).resolves.toEqual(
      [],
    );
  });
});

describe('createRoutineBridge apps quando o nativo está presente', () => {
  it('deve encaminhar apps e ícone quando o nativo responde', async () => {
    const getAppIcon = jest.fn(async (pkg: string) => `icon:${pkg}`);
    const bridge = createRoutineBridge({
      listInstalledApps: async () => INSTALLED,
      getAppIcon,
    });
    await expect(bridge.listInstalledApps()).resolves.toEqual(INSTALLED);
    await expect(bridge.getAppIcon('com.a.app')).resolves.toBe(
      'icon:com.a.app',
    );
    expect(getAppIcon).toHaveBeenCalledWith('com.a.app');
  });

  it('deve cair no fallback quando apps ou ícone rejeitam', async () => {
    const bridge = createRoutineBridge({
      listInstalledApps: async () => {
        throw new Error('apps failed');
      },
      getAppIcon: async () => {
        throw new Error('icon failed');
      },
    });
    await expect(bridge.listInstalledApps()).resolves.toEqual([]);
    await expect(bridge.getAppIcon('com.a.app')).resolves.toBeNull();
  });
});
