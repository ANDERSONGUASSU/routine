import { Alert } from 'react-native';
import { toLocalDate } from '../../../core/dates';
import type { DataLayer } from '../../../data/data-layer';
import type { TaskOccurrenceWithTask } from '../../../data/tasks/occurrences.mappers';
import type { ManualTransferOption } from '../../../domain/routine/transfer';
import { notifyIfRoutineTasksCompleted } from './notify-routine-completed';

export async function transferOccurrence(
  layer: DataLayer | null,
  occurrence: TaskOccurrenceWithTask,
  option: ManualTransferOption,
  chosenInstanceId?: string,
): Promise<void> {
  if (!layer) return;
  const currentInstanceId = occurrence.routineInstanceId;
  if (!currentInstanceId) return;
  try {
    const result = await layer.transferOccurrence.transfer({
      occurrenceId: occurrence.id,
      currentInstanceId,
      option,
      day: toLocalDate(layer.clock.now()),
      ...(chosenInstanceId ? { chosenInstanceId } : {}),
    });
    if (!result.ok) {
      Alert.alert('Não foi possível transferir', result.error);
    }
  } catch (error) {
    Alert.alert(
      'Não foi possível transferir',
      error instanceof Error ? error.message : 'Tente novamente.',
    );
  }
}

export async function toggleDone(
  layer: DataLayer | null,
  occurrence: TaskOccurrenceWithTask,
  bump: () => void,
): Promise<void> {
  if (!layer) return;
  try {
    await layer.repositories.occurrences.updateStatus(
      occurrence.id,
      occurrence.status === 'done' ? 'pending' : 'done',
      layer.clock.now(),
    );
    await notifyIfRoutineTasksCompleted(layer, occurrence);
    bump();
  } catch (error) {
    Alert.alert(
      'Não foi possível atualizar',
      error instanceof Error ? error.message : 'Tente novamente.',
    );
  }
}
