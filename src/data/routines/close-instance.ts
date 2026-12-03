import { decideCarry } from '../../domain/routine/carry-over';
import type { TaskOccurrence } from '../../domain/routine/types';
import { nextDueDate } from '../../domain/recurrence/next-occurrence';
import { parseRrule } from '../../domain/recurrence/rrule';
import { carryOccurrence } from './close-instance-carry';
import type { CloseInstance, CloseInstanceDeps } from './close-instance.types';

async function closeLast(
  occurrence: TaskOccurrence,
  maxCarryDays: number,
  now: number,
  deps: CloseInstanceDeps,
): Promise<void> {
  const task = await deps.tasks.getTask(occurrence.taskId);
  if (task === null) {
    await deps.occurrences.updateStatus(occurrence.id, 'missed', now);
    return;
  }
  const parsed = task.rrule === null ? null : parseRrule(task.rrule);
  const rule = parsed !== null && parsed.ok ? parsed.value : null;
  const carriedDays = await deps.occurrences.countPendingCarryByTask(task.id);
  const decision = decideCarry({
    isRecurring: rule !== null,
    policy: task.carryOverPolicy,
    carriedDays,
    maxCarryDays,
  });
  if (decision === 'carry' && rule !== null) {
    const nextDate = nextDueDate(rule, task.dtstart, occurrence.scheduledDate);
    if (nextDate !== null) {
      await carryOccurrence({ deps, task, occurrence, nextDate, now });
      return;
    }
  }
  await deps.occurrences.updateStatus(occurrence.id, 'missed', now);
}

export function createCloseInstance(deps: CloseInstanceDeps): CloseInstance {
  return {
    async close(instance, nextInstance): Promise<void> {
      const pending = await deps.occurrences.listPendingByInstance(instance.id);
      if (pending.length === 0) {
        return;
      }
      const now = deps.clock.now();
      if (nextInstance !== null) {
        for (const occurrence of pending) {
          await deps.occurrences.moveToInstance(
            occurrence.id,
            nextInstance.id,
            now,
          );
        }
        return;
      }
      const maxCarryDays = await deps.settings.getMaxCarryDays();
      for (const occurrence of pending) {
        await closeLast(occurrence, maxCarryDays, now, deps);
      }
    },
  };
}
