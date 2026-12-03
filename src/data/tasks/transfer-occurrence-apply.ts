import { err, ok, type Result } from '../../core/result';
import type { Clock } from '../../core/clock';
import type { IdGenerator } from '../../core/ids';
import type { TaskOccurrence } from '../../domain/routine/types';
import type { TransferPlan } from '../../domain/routine/transfer';
import { findRoutineInstanceId } from '../routines/occurrence-destination';
import type { InstancesRepository } from '../routines/instances.repository';
import type { OccurrencesRepository } from './occurrences.repository';
import type { TasksRepository } from './tasks.repository';

export interface TransferOccurrenceDeps {
  occurrences: Pick<
    OccurrencesRepository,
    | 'getById'
    | 'moveToInstance'
    | 'setScheduledDate'
    | 'updateStatus'
    | 'insertOccurrence'
  >;
  tasks: Pick<TasksRepository, 'getTask'>;
  instances: Pick<InstancesRepository, 'listInstancesByDate' | 'getInstance'>;
  materialize(day: string): Promise<void>;
  clock: Clock;
  ids: IdGenerator;
}

export function nextInstanceId(
  instances: { id: string; plannedStart: number }[],
  currentId: string,
): string | null {
  const current = instances.find(item => item.id === currentId);
  if (!current) {
    return null;
  }
  return (
    instances.find(item => item.plannedStart > current.plannedStart)?.id ?? null
  );
}

function buildCarry(
  occ: TaskOccurrence,
  tomorrow: string,
  instanceId: string | null,
  now: number,
  id: string,
): TaskOccurrence {
  return {
    id,
    taskId: occ.taskId,
    routineInstanceId: instanceId,
    scheduledDate: tomorrow,
    originDate: occ.originDate,
    kind: 'carry',
    scheduledAt: null,
    status: 'pending',
    completedAt: null,
    carriedFromId: occ.id,
    transferredToId: null,
    transferredFromId: null,
    notes: null,
    createdAt: now,
    updatedAt: now,
  };
}

async function applyPostpone(
  deps: TransferOccurrenceDeps,
  occ: TaskOccurrence,
  tomorrow: string,
  now: number,
): Promise<Result<null, string>> {
  const task = await deps.tasks.getTask(occ.taskId);
  if (task === null) {
    return err('task_not_found');
  }
  await deps.materialize(tomorrow);
  const destId = await findRoutineInstanceId(
    deps.instances,
    task.routineId,
    tomorrow,
  );
  if (occ.kind === 'carry') {
    await deps.occurrences.setScheduledDate(occ.id, tomorrow, now);
    await deps.occurrences.moveToInstance(occ.id, destId, now);
    await deps.occurrences.updateStatus(occ.id, 'postponed', now);
    return ok(null);
  }
  const carry = buildCarry(occ, tomorrow, destId, now, deps.ids.next('occ'));
  await deps.occurrences.insertOccurrence(carry);
  await deps.occurrences.updateStatus(occ.id, 'postponed', now);
  return ok(null);
}

export async function applyPlan(
  deps: TransferOccurrenceDeps,
  occ: TaskOccurrence,
  plan: TransferPlan,
  now: number,
): Promise<Result<null, string>> {
  if (plan.action === 'move') {
    await deps.occurrences.moveToInstance(occ.id, plan.instanceId, now);
    return ok(null);
  }
  if (plan.action === 'status') {
    await deps.occurrences.updateStatus(occ.id, plan.status, now);
    return ok(null);
  }
  return applyPostpone(deps, occ, plan.scheduledDate, now);
}
