import {
  AndroidNotificationSetting,
  AuthorizationStatus,
} from 'react-native-notify-kit';
import type {
  AlarmPermissionStatus,
  BatteryOptimizationStatus,
  NotificationPermissionStatus,
} from '../notifications.types';

export function mapAuthorizationStatus(
  status: AuthorizationStatus,
): NotificationPermissionStatus {
  if (status === AuthorizationStatus.AUTHORIZED) return 'granted';
  if (status === AuthorizationStatus.PROVISIONAL) return 'granted';
  if (status === AuthorizationStatus.DENIED) return 'denied';
  return 'not-determined';
}

export function mapAlarmSetting(
  setting: AndroidNotificationSetting,
): AlarmPermissionStatus {
  if (setting === AndroidNotificationSetting.ENABLED) return 'enabled';
  if (setting === AndroidNotificationSetting.DISABLED) return 'disabled';
  return 'unsupported';
}

/** `null` representa falha ao consultar o sistema. */
export function mapBatteryOptimization(
  enabled: boolean | null,
): BatteryOptimizationStatus {
  if (enabled === null) return 'unknown';
  return enabled ? 'enabled' : 'disabled';
}
