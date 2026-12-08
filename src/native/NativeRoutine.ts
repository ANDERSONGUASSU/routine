import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export type BlockStatus = {
  accessibilityEnabled: boolean;
  overlayActive: boolean;
  pausedUntil: number | null;
  pauseActive: boolean;
  snapshotAgeMs: number | null;
  snapshotStale: boolean;
  snapshotPresent: boolean;
};

export type PermissionStatus = {
  accessibilityEnabled: boolean;
  notificationsEnabled: boolean;
  exactAlarmEnabled: boolean;
  batteryOptimizationIgnored: boolean;
  usageAccessGranted: boolean;
};

export interface Spec extends TurboModule {
  getBlockStatus(): Promise<BlockStatus>;
  getPermissionStatus(): Promise<PermissionStatus>;
  writePolicySnapshot(json: string): Promise<void>;
  isDeviceSecure(): Promise<boolean>;
  openAccessibilitySettings(): Promise<void>;
  openNotificationSettings(): Promise<void>;
  openExactAlarmSettings(): Promise<void>;
  openBatterySettings(): Promise<void>;
  openAutostartSettings(): Promise<void>;
  openAppDetails(): Promise<void>;
}

export default TurboModuleRegistry.get<Spec>('Routine');
