import type { IdGenerator } from '../../core/ids';
import type { Task, TaskOccurrence } from '../../domain/routine/types';
import type { CloseInstanceDeps } from './close-instance.types';
import { findRoutineInstanceId } from './occurrence-destination';

interface CarryInput {
  deps: CloseInstanceDeps;
  task: Task;
  occurrence: TaskOccurrence;
  nextDate: string;
  now: number;
}

function buildCarry(
  task: Task,
  occurrence: TaskOccurrence,
  nextDate: string,
  instanceId: string | null,
  now: number,
  ids: IdGenerator,
): TaskOccurrence {
  return {
    id: ids.next('occ'),
    taskId: task.id,
    routineInstanceId: instanceId,
    scheduledDate: nextDate,
    originDate: occurrence.originDate,
    kind: 'carry',
    scheduledAt: null,
    status: 'pending',
    completedAt: null,
    carriedFromId: occurrence.id,
    transferredToId: null,
    transferredFromId: null,
    notes: null,
    createdAt: now,
    updatedAt: now,
  };
}

async function moveExistingCarry(
  input: CarryInput,
  instanceId: string | null,
): Promise<void> {
  const { deps, occurrence, nextDate, now } = input;
  await deps.occurrences.setScheduledDate(occurrence.id, nextDate, now);
  await deps.occurrences.moveToInstance(occurrence.id, instanceId, now);
}

export async function carryOccurrence(input: CarryInput): Promise<void> {
  const { deps, task, occurrence, nextDate, now } = input;
  await deps.materialize(nextDate);
  const instanceId = await findRoutineInstanceId(
    deps.instances,
    task.routineId,
    nextDate,
  );
  if (occurrence.kind === 'carry') {
    await moveExistingCarry(input, instanceId);
    return;
  }
  const carry = buildCarry(
    task,
    occurrence,
    nextDate,
    instanceId,
    now,
    deps.ids,
  );
  await deps.occurrences.insertOccurrence(carry);
  await deps.occurrences.updateStatus(occurrence.id, 'postponed', now);
}
