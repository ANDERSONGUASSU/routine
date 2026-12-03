import { useCallback, useState } from 'react';
import type { DataLayer } from '../../../data/data-layer';
import type { TaskOccurrenceWithTask } from '../../../data/tasks/occurrences.mappers';
import type { SheetOption } from '../components/OptionSheet';
import type { DashboardSnapshot } from '../dashboard.types';
import { orderInstances } from '../lib/instance-order';
import {
  buildRoutineChoices,
  buildTransferOptions,
  toSheetOptions,
} from '../lib/transfer-menu';
import { toggleDone, transferOccurrence } from '../lib/task-ops';

export interface SheetState {
  title: string;
  options: SheetOption[];
}

export interface TaskActions {
  sheet: SheetState | null;
  routineSheet: SheetState | null;
  toggleDone(occurrence: TaskOccurrenceWithTask): Promise<void>;
  openActions(occurrence: TaskOccurrenceWithTask): void;
  close(): void;
}

export function useTaskActions(
  layer: DataLayer | null,
  data: DashboardSnapshot | null,
  bump: () => void,
): TaskActions {
  const [sheet, setSheet] = useState<SheetState | null>(null);
  const [routineSheet, setRoutineSheet] = useState<SheetState | null>(null);

  const close = useCallback(() => {
    setSheet(null);
    setRoutineSheet(null);
  }, []);

  const openActions = useCallback(
    (occurrence: TaskOccurrenceWithTask) => {
      if (!data) return;
      const order = orderInstances(
        data.instances,
        occurrence.routineInstanceId,
        data.current?.id ?? null,
      );
      const entries = buildTransferOptions({
        nextExists: order.next !== null,
        hasOther: order.others.length > 0,
      });
      const choices = buildRoutineChoices(order.others, data.routines);
      setSheet({
        title: occurrence.title,
        options: toSheetOptions(entries, {
          transfer: option => {
            setSheet(null);
            void transferOccurrence(layer, occurrence, option.key);
          },
          choose: () => {
            setSheet(null);
            setRoutineSheet({
              title: 'Escolher rotina',
              options: choices.map(choice => ({
                label: choice.label,
                onPress: () => {
                  setRoutineSheet(null);
                  void transferOccurrence(
                    layer,
                    occurrence,
                    'choose_routine',
                    choice.instanceId,
                  );
                },
              })),
            });
          },
        }),
      });
    },
    [layer, data],
  );

  const toggle = useCallback(
    (occurrence: TaskOccurrenceWithTask) => toggleDone(layer, occurrence, bump),
    [layer, bump],
  );

  return { sheet, routineSheet, toggleDone: toggle, openActions, close };
}
