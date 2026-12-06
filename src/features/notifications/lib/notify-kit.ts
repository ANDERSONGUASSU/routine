import notifee, {
  AndroidImportance,
  type AndroidChannel,
} from 'react-native-notify-kit';
import type {
  NotificationPermissionStatus,
  NotificationScheduler,
  NotificationStatus,
} from '../notifications.types';
import {
  mapAlarmSetting,
  mapAuthorizationStatus,
  mapBatteryOptimization,
} from './status';
import {
  cancelReminder,
  displayNow,
  getTriggerNotificationIds,
  scheduleReminder,
} from './reminders';

export const TASK_CHANNEL_ID = 'rotina-tasks';
export const ROUTINE_CHANNEL_ID = 'rotina-routines';

const CHANNELS: readonly AndroidChannel[] = [
  {
    id: TASK_CHANNEL_ID,
    name: 'Lembretes de tarefa',
    importance: AndroidImportance.DEFAULT,
  },
  {
    id: ROUTINE_CHANNEL_ID,
    name: 'Rotinas',
    importance: AndroidImportance.DEFAULT,
  },
];

async function readBattery(): Promise<NotificationStatus['battery']> {
  try {
    const enabled = await notifee.isBatteryOptimizationEnabled();
    return mapBatteryOptimization(enabled);
  } catch {
    return 'unknown';
  }
}

async function ensureChannels(): Promise<void> {
  const existing = await notifee.getChannels();
  const known = new Set(existing.map(channel => channel.id));
  const missing = CHANNELS.filter(channel => !known.has(channel.id));
  if (missing.length > 0) {
    await notifee.createChannels(missing);
  }
}

async function getStatus(): Promise<NotificationStatus> {
  const settings = await notifee.getNotificationSettings();
  return {
    permission: mapAuthorizationStatus(settings.authorizationStatus),
    alarm: mapAlarmSetting(settings.android.alarm),
    battery: await readBattery(),
  };
}

async function requestPermission(): Promise<NotificationPermissionStatus> {
  const settings = await notifee.requestPermission();
  return mapAuthorizationStatus(settings.authorizationStatus);
}

async function openSettings(): Promise<void> {
  await notifee.openNotificationSettings();
}

async function sendTest(): Promise<void> {
  await ensureChannels();
  await notifee.displayNotification({
    title: 'Rotina',
    body: 'Notificações funcionando.',
    android: {
      channelId: ROUTINE_CHANNEL_ID,
      smallIcon: 'ic_notification',
    },
  });
}

export const notificationScheduler: NotificationScheduler = {
  ensureChannels,
  getStatus,
  requestPermission,
  openSettings,
  sendTest,
  getTriggerNotificationIds,
  scheduleReminder,
  displayNow,
  cancelReminder,
};
