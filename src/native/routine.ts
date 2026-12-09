import type {
  BlockStatus,
  InstalledApp,
  PermissionStatus,
  Spec,
} from './NativeRoutine';
import NativeRoutine from './NativeRoutine';

export type { InstalledApp } from './NativeRoutine';

export const EMPTY_BLOCK_STATUS: BlockStatus = {
  accessibilityEnabled: false,
  overlayActive: false,
  pausedUntil: null,
  pauseActive: false,
  snapshotAgeMs: null,
  snapshotStale: true,
  snapshotPresent: false,
};

export const EMPTY_PERMISSION_STATUS: PermissionStatus = {
  accessibilityEnabled: false,
  notificationsEnabled: false,
  exactAlarmEnabled: false,
  batteryOptimizationIgnored: false,
  usageAccessGranted: false,
};

export type RoutineBridge = {
  getBlockStatus(): Promise<BlockStatus>;
  getPermissionStatus(): Promise<PermissionStatus>;
  listInstalledApps(): Promise<InstalledApp[]>;
  getAppIcon(packageName: string): Promise<string | null>;
  writePolicySnapshot(json: string): Promise<void>;
  isDeviceSecure(): Promise<boolean>;
  openAccessibilitySettings(): Promise<void>;
  openNotificationSettings(): Promise<void>;
  openExactAlarmSettings(): Promise<void>;
  openBatterySettings(): Promise<void>;
  openAutostartSettings(): Promise<void>;
  openAppDetails(): Promise<void>;
};

const resolved = (): Promise<void> => Promise.resolve();

export function createRoutineBridge(
  native: Partial<Spec> | null,
): RoutineBridge {
  const blockStatus = (): Promise<BlockStatus> =>
    native?.getBlockStatus
      ? native.getBlockStatus().catch(() => EMPTY_BLOCK_STATUS)
      : Promise.resolve(EMPTY_BLOCK_STATUS);
  const permissionStatus = (): Promise<PermissionStatus> =>
    native?.getPermissionStatus
      ? native.getPermissionStatus().catch(() => EMPTY_PERMISSION_STATUS)
      : Promise.resolve(EMPTY_PERMISSION_STATUS);
  return {
    getBlockStatus: blockStatus,
    getPermissionStatus: permissionStatus,
    listInstalledApps: () =>
      native?.listInstalledApps
        ? native.listInstalledApps().catch(() => [])
        : Promise.resolve([]),
    getAppIcon: (packageName: string) =>
      native?.getAppIcon
        ? native.getAppIcon(packageName).catch(() => null)
        : Promise.resolve(null),
    writePolicySnapshot: json =>
      native?.writePolicySnapshot
        ? native.writePolicySnapshot(json)
        : resolved(),
    isDeviceSecure: () =>
      native?.isDeviceSecure
        ? native.isDeviceSecure().catch(() => false)
        : Promise.resolve(false),
    openAccessibilitySettings: () =>
      native?.openAccessibilitySettings
        ? native.openAccessibilitySettings()
        : resolved(),
    openNotificationSettings: () =>
      native?.openNotificationSettings
        ? native.openNotificationSettings()
        : resolved(),
    openExactAlarmSettings: () =>
      native?.openExactAlarmSettings
        ? native.openExactAlarmSettings()
        : resolved(),
    openBatterySettings: () =>
      native?.openBatterySettings ? native.openBatterySettings() : resolved(),
    openAutostartSettings: () =>
      native?.openAutostartSettings
        ? native.openAutostartSettings()
        : resolved(),
    openAppDetails: () =>
      native?.openAppDetails ? native.openAppDetails() : resolved(),
  };
}

export const routine = createRoutineBridge(NativeRoutine ?? null);
