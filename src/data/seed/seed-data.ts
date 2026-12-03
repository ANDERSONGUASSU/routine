import type { IdGenerator } from '../../core/ids';
import type { Routine } from '../../domain/routine/types';

interface RoutineSeed {
  name: string;
  startMin: number;
  endMin: number;
  color: string;
  icon: string;
  position: number;
}

const ROUTINES: RoutineSeed[] = [
  {
    name: 'Manhã',
    startMin: 330,
    endMin: 720,
    color: '#f59e0b',
    icon: 'sunrise',
    position: 0,
  },
  {
    name: 'Tarde',
    startMin: 720,
    endMin: 1080,
    color: '#3b82f6',
    icon: 'sun',
    position: 1,
  },
  {
    name: 'Noite',
    startMin: 1080,
    endMin: 1320,
    color: '#8b5cf6',
    icon: 'moon',
    position: 2,
  },
];

export function buildSeedRoutines(now: number, ids: IdGenerator): Routine[] {
  return ROUTINES.map(seed => ({
    id: ids.next('r'),
    name: seed.name,
    startMin: seed.startMin,
    endMin: seed.endMin,
    enabled: true,
    color: seed.color,
    icon: seed.icon,
    position: seed.position,
    blockPolicy: 'inherit',
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  }));
}
