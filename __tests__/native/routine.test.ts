import type {
  BlockStatus,
  PermissionStatus,
  Spec,
} from '../../src/native/NativeRoutine';
import {
  createRoutineBridge,
  EMPTY_BLOCK_STATUS,
  EMPTY_PERMISSION_STATUS,
} from '../../src/native/routine';
const BLOCK_STATUS: BlockStatus = {
  accessibilityEnabled: true,
  overlayActive: true,
  pausedUntil: 10,
  pauseActive: true,
  snapshotAgeMs: 10,
  snapshotStale: false,
  snapshotPresent: true,
};
const PERMISSION_STATUS: PermissionStatus = {
  accessibilityEnabled: true,
  notificationsEnabled: true,
  exactAlarmEnabled: true,
  batteryOptimizationIgnored: true,
  usageAccessGranted: true,
};
describe('createRoutineBridge quando o nativo está ausente', () => {
  it('deve devolver fallback sem lançar com null', async () => {
    const bridge = createRoutineBridge(null);
    await expect(bridge.getBlockStatus()).resolves.toEqual(EMPTY_BLOCK_STATUS);
    await expect(bridge.getPermissionStatus()).resolves.toEqual(
      EMPTY_PERMISSION_STATUS,
    );
    await expect(bridge.isDeviceSecure()).resolves.toBe(false);
    await expect(bridge.writePolicySnapshot('{}')).resolves.toBeUndefined();
    await expect(bridge.openAccessibilitySettings()).resolves.toBeUndefined();
  });

  it('deve devolver fallback sem lançar com objeto vazio', async () => {
    const bridge = createRoutineBridge({});
    await expect(bridge.getBlockStatus()).resolves.toEqual(EMPTY_BLOCK_STATUS);
    await expect(bridge.isDeviceSecure()).resolves.toBe(false);
  });
});
describe('createRoutineBridge quando o nativo está presente', () => {
  it('deve chamar os métodos nativos de status', async () => {
    const native: Partial<Spec> = {
      getBlockStatus: async () => BLOCK_STATUS,
      getPermissionStatus: async () => PERMISSION_STATUS,
      isDeviceSecure: async () => true,
    };
    const bridge = createRoutineBridge(native);
    await expect(bridge.getBlockStatus()).resolves.toEqual(BLOCK_STATUS);
    await expect(bridge.getPermissionStatus()).resolves.toEqual(
      PERMISSION_STATUS,
    );
    await expect(bridge.isDeviceSecure()).resolves.toBe(true);
  });

  it('deve cair no fallback quando o status nativo rejeita', async () => {
    const bridge = createRoutineBridge({
      getBlockStatus: async () => {
        throw new Error('status failed');
      },
      getPermissionStatus: async () => {
        throw new Error('permissions failed');
      },
      isDeviceSecure: async () => {
        throw new Error('keyguard failed');
      },
    });
    await expect(bridge.getBlockStatus()).resolves.toEqual(EMPTY_BLOCK_STATUS);
    await expect(bridge.getPermissionStatus()).resolves.toEqual(
      EMPTY_PERMISSION_STATUS,
    );
    await expect(bridge.isDeviceSecure()).resolves.toBe(false);
  });

  it('deve encaminhar escrita e deep links ao nativo', async () => {
    const write = jest.fn(async () => undefined);
    const openAccessibility = jest.fn(async () => undefined);
    const bridge = createRoutineBridge({
      writePolicySnapshot: write,
      openAccessibilitySettings: openAccessibility,
    });
    await bridge.writePolicySnapshot('{"schemaVersion":1}');
    await bridge.openAccessibilitySettings();
    expect(write).toHaveBeenCalledWith('{"schemaVersion":1}');
    expect(openAccessibility).toHaveBeenCalledTimes(1);
  });

  it('deve propagar erro quando escrita nativa rejeita', async () => {
    const bridge = createRoutineBridge({
      writePolicySnapshot: async () => {
        throw new Error('E_SNAPSHOT');
      },
    });
    await expect(bridge.writePolicySnapshot('x')).rejects.toThrow('E_SNAPSHOT');
  });

  it('deve propagar erro quando deep link nativo rejeita', async () => {
    const bridge = createRoutineBridge({
      openAppDetails: async () => {
        throw new Error('E_SETTINGS');
      },
    });
    await expect(bridge.openAppDetails()).rejects.toThrow('E_SETTINGS');
  });
});
