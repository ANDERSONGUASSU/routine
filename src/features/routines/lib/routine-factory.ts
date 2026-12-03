import type { DataLayer } from '../../../data/data-layer';
import type { Routine } from '../../../domain/routine/types';
import type { CreateRoutineInput } from '../routines.types';

export function buildRoutine(
  layer: DataLayer,
  input: CreateRoutineInput,
  routines: Routine[],
): Routine {
  const now = layer.clock.now();
  const position =
    routines.reduce((max, r) => Math.max(max, r.position), 0) + 10;
  return {
    id: layer.ids.next('routine'),
    name: input.name,
    startMin: input.startMin,
    endMin: input.endMin,
    enabled: true,
    color: null,
    icon: null,
    position,
    blockPolicy: 'inherit',
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
}
