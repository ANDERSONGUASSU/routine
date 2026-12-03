import type { InstancesRepository } from './instances.repository';

export async function findRoutineInstanceId(
  instances: Pick<InstancesRepository, 'listInstancesByDate'>,
  routineId: string | null,
  day: string,
): Promise<string | null> {
  if (routineId === null) {
    return null;
  }
  const dayInstances = await instances.listInstancesByDate(day);
  return dayInstances.find(item => item.routineId === routineId)?.id ?? null;
}
