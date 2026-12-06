import notifee, { RepeatFrequency, TriggerType } from 'react-native-notify-kit';
import type { NotificationPlanItem } from '../../../domain/notifications/plan.types';

export async function scheduleReminder(
  item: NotificationPlanItem,
): Promise<void> {
  await notifee.createTriggerNotification(
    {
      id: item.id,
      title: item.title,
      body: item.body,
      android: {
        channelId: item.channelId,
        smallIcon: 'ic_notification',
      },
    },
    {
      type: TriggerType.TIMESTAMP,
      timestamp: item.scheduledAt,
      repeatFrequency: item.repeatDaily
        ? RepeatFrequency.DAILY
        : RepeatFrequency.NONE,
      alarmManager: { allowWhileIdle: true },
    },
  );
}

export async function displayNow(item: NotificationPlanItem): Promise<void> {
  await notifee.displayNotification({
    id: item.id,
    title: item.title,
    body: item.body,
    android: {
      channelId: item.channelId,
      smallIcon: 'ic_notification',
    },
  });
}

export function cancelReminder(id: string): Promise<void> {
  return notifee.cancelTriggerNotification(id);
}

export function getTriggerNotificationIds(): Promise<string[]> {
  return notifee.getTriggerNotificationIds();
}
