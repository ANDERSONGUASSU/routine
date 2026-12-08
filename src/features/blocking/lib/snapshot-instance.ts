import type { SnapshotInstance } from '../../../domain/blocking/policy.types';
import type { Routine, RoutineInstance } from '../../../domain/routine/types';
import type { OccurrencesRepository } from '../../../data/tasks/occurrences.repository';

const DEFAULT_MESSAGE = 'Conclua as tarefas obrigatórias para desbloquear.';

export async function toSnapshotInstance(
  instance: RoutineInstance,
  routine: Routine,
  occurrences: OccurrencesRepository,
): Promise<SnapshotInstance> {
  const [requiredTotal, requiredPending, pending] = await Promise.all([
    occurrences.countRequiredTotal(instance.id),
    occurrences.countRequiredPending(instance.id),
    occurrences.listPendingByInstance(instance.id),
  ]);
  return {
    id: instance.id,
    routineId: instance.routineId,
    routineName: routine.name,
    blocking: routine.enabled && routine.blockPolicy !== 'never',
    start: instance.plannedStart,
    end: instance.plannedEnd,
    requiredTotal,
    requiredPending,
    pendingTitles: pending
      .filter(item => item.isRequired)
      .map(item => item.title),
    message: DEFAULT_MESSAGE,
  };
}
