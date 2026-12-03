import type { IdGenerator } from '../../core/ids';
import type { Routine, Task } from '../../domain/routine/types';
import { TASK_SEEDS } from './task-seeds';

export function buildSeedTasks(
  routines: Routine[],
  day: string,
  now: number,
  ids: IdGenerator,
): Task[] {
  const byName = new Map(routines.map(routine => [routine.name, routine]));
  return TASK_SEEDS.flatMap((seed, index) => {
    const routine = byName.get(seed.routine);
    if (!routine) {
      return [];
    }
    return [
      {
        id: ids.next('t'),
        routineId: routine.id,
        listId: null,
        title: seed.title,
        description: null,
        priority: seed.priority,
        category: null,
        color: routine.color,
        icon: null,
        estimatedMin: seed.estimatedMin,
        isRequired: seed.required,
        carryOverPolicy: 'missed',
        rrule: 'FREQ=DAILY',
        dtstart: day,
        dueTimeMin: null,
        reminderOffsets: [],
        position: index,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
        archivedAt: null,
      },
    ];
  });
}
