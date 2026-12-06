import type { DataLayer } from '../../../data/data-layer';
import type { TaskOccurrenceWithTask } from '../../../data/tasks/occurrences.mappers';
import { routineCompletionService } from '../../notifications/routine-completion-service';

export async function notifyIfRoutineTasksCompleted(
  layer: DataLayer,
  occurrence: TaskOccurrenceWithTask,
): Promise<void> {
  const instanceId = occurrence.routineInstanceId;
  if (occurrence.status === 'done' || !occurrence.isRequired || !instanceId) {
    return;
  }
  try {
    const items = await layer.repositories.occurrences.listByInstance(
      instanceId,
    );
    const required = items.filter(item => item.isRequired);
    if (
      required.length === 0 ||
      required.some(item => item.status !== 'done')
    ) {
      return;
    }
    const instance = await layer.repositories.instances.getInstance(instanceId);
    if (!instance) return;
    const routine = await layer.repositories.routines.getRoutine(
      instance.routineId,
    );
    if (routine) {
      await routineCompletionService.notifyRoutineCompleted(
        layer,
        routine,
        instance,
      );
    }
  } catch {
    return;
  }
}
