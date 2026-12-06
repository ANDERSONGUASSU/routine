import { addLocalDays, toLocalDate } from '../../core/dates';
import type { Routine } from '../routine/types';
import { reminderAt } from './reminder-time';
import type { NotificationPlanItem } from './plan.types';

const CHANNEL_ID = 'rotina-routines';
const PAST_BUFFER_MS = 30_000;

export interface RoutineReminderSettings {
  enabled: boolean;
  routineStartEnabled: boolean;
  routineEndEnabled: boolean;
}

function nextDailyTime(now: number, minute: number): number {
  const today = toLocalDate(now);
  const todayAt = reminderAt(today, minute, 0);
  return todayAt > now + PAST_BUFFER_MS
    ? todayAt
    : reminderAt(addLocalDays(today, 1), minute, 0);
}

export function buildRoutineReminderPlan(
  now: number,
  routine: Routine,
  settings: RoutineReminderSettings,
): NotificationPlanItem[] {
  if (!settings.enabled || !routine.enabled) return [];
  const items: NotificationPlanItem[] = [];
  if (settings.routineStartEnabled) {
    items.push({
      id: `rotina:routine:${routine.id}:start`,
      entityId: routine.id,
      type: 'routine',
      offset: 0,
      reference: 'routineStart',
      title: routine.name,
      body: 'Sua rotina começou.',
      channelId: CHANNEL_ID,
      channelName: 'Rotinas',
      scheduledAt: nextDailyTime(now, routine.startMin),
      repeatDaily: true,
    });
  }
  if (settings.routineEndEnabled) {
    items.push({
      id: `rotina:routine:${routine.id}:end`,
      entityId: routine.id,
      type: 'routine',
      offset: 0,
      reference: 'routineEnd',
      title: 'Fim da rotina',
      body: 'Sua rotina terminou. Toque para revisar o que ficou pendente.',
      channelId: CHANNEL_ID,
      channelName: 'Rotinas',
      scheduledAt: nextDailyTime(now, routine.endMin),
      repeatDaily: true,
    });
  }
  return items;
}
