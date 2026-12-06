import type { NotificationPlanItem } from './plan.types';
import type { Routine, Task } from '../routine/types';
import { occursOn, parseRrule } from '../recurrence/rrule';
import { reminderAt, reminderDates } from './reminder-time';

const TASK_CHANNEL_ID = 'rotina-tasks';
const TASK_CHANNEL_NAME = 'Lembretes de tarefa';

/** 30 seconds buffer to ignore reminders already on the edge of the past. */
const PAST_BUFFER_MS = 30_000;
export function buildTaskReminderPlan(
  now: number,
  routine: Routine,
  task: Task,
): NotificationPlanItem[] {
  if (
    !routine.enabled ||
    task.routineId !== routine.id ||
    task.reminderOffsets.length === 0
  ) {
    return [];
  }
  const usesDueTime = task.dueTimeMin !== null;
  const referenceMin = usesDueTime ? task.dueTimeMin! : routine.startMin;
  const parsedRule = task.rrule === null ? null : parseRrule(task.rrule);
  if (parsedRule && !parsedRule.ok) return [];
  const items: NotificationPlanItem[] = [];
  for (const date of reminderDates(now)) {
    if (date < task.dtstart) continue;
    if (parsedRule && !occursOn(parsedRule.value, task.dtstart, date)) continue;
    if (!parsedRule && date !== task.dtstart) continue;
    for (const offset of new Set(task.reminderOffsets)) {
      if (!Number.isInteger(offset) || offset < 0 || offset > 1440) continue;
      const scheduledAt = reminderAt(date, referenceMin, offset);
      if (scheduledAt <= now + PAST_BUFFER_MS) continue;
      items.push({
        id: `rotina:task:${task.id}:${date}:${offset}`,
        entityId: task.id,
        type: 'task',
        offset,
        reference: usesDueTime ? 'dueTime' : 'routineStart',
        title: task.title,
        body: offset === 0 ? 'É agora' : `Começa em ${offset} min`,
        channelId: TASK_CHANNEL_ID,
        channelName: TASK_CHANNEL_NAME,
        scheduledAt,
      });
    }
  }
  return items;
}
