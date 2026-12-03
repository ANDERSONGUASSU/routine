import type { Routine } from '../../../domain/routine/routines.types';
import type { InstanceRef } from './instance-order';
import type { SheetOption } from '../components/OptionSheet';

export interface TransferOption {
  key:
    | 'next_routine'
    | 'choose_routine'
    | 'tomorrow'
    | 'ignore'
    | 'mark_missed';
  label: string;
}

export interface TransferMenuInput {
  nextExists: boolean;
  hasOther: boolean;
}

export function buildTransferOptions(
  input: TransferMenuInput,
): TransferOption[] {
  const options: TransferOption[] = [];
  if (input.nextExists)
    options.push({
      key: 'next_routine',
      label: 'Transferir para a próxima rotina',
    });
  if (input.hasOther)
    options.push({ key: 'choose_routine', label: 'Escolher outra rotina' });
  options.push({ key: 'tomorrow', label: 'Adiar para amanhã' });
  options.push({ key: 'ignore', label: 'Ignorar tarefa' });
  options.push({ key: 'mark_missed', label: 'Marcar como não realizada' });
  return options;
}

export function buildRoutineChoices(
  instances: InstanceRef[],
  routines: Routine[],
): Array<{ label: string; instanceId: string }> {
  return instances.map(i => ({
    label: routines.find(r => r.id === i.routineId)?.name ?? i.routineId,
    instanceId: i.id,
  }));
}

export function toSheetOptions(
  entries: TransferOption[],
  handlers: { transfer: (option: TransferOption) => void; choose: () => void },
): Array<SheetOption> {
  return entries.map(entry => {
    if (entry.key === 'choose_routine') {
      return { label: entry.label, onPress: handlers.choose };
    }
    return { label: entry.label, onPress: () => handlers.transfer(entry) };
  });
}
