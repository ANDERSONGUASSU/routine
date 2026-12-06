export type NotificationPermissionStatus =
  | 'granted'
  | 'denied'
  | 'not-determined';

export type AlarmPermissionStatus = 'enabled' | 'disabled' | 'unsupported';

/** `enabled` significa que a otimização de bateria está ligada (prejudicial). */
export type BatteryOptimizationStatus = 'enabled' | 'disabled' | 'unknown';

export type NotificationTone = 'ok' | 'alert' | 'neutral';

export interface NotificationStatus {
  readonly permission: NotificationPermissionStatus;
  readonly alarm: AlarmPermissionStatus;
  readonly battery: BatteryOptimizationStatus;
}

export interface NotificationScheduler {
  ensureChannels(): Promise<void>;
  getStatus(): Promise<NotificationStatus>;
  requestPermission(): Promise<NotificationPermissionStatus>;
  openSettings(): Promise<void>;
  sendTest(): Promise<void>;
}

export interface NotificationStatusAction {
  readonly label: string;
  readonly onPress: () => void;
}
