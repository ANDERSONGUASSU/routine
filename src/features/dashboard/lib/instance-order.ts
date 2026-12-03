export interface InstanceRef {
  id: string;
  plannedStart: number;
  routineId: string;
}

export interface InstanceOrder {
  next: InstanceRef | null;
  others: InstanceRef[];
}

export function orderInstances(
  instances: InstanceRef[],
  occurrenceInstanceId: string | null,
  currentId: string | null,
): InstanceOrder {
  const sorted = [...instances].sort((a, b) => a.plannedStart - b.plannedStart);
  const currentIdEffective = occurrenceInstanceId ?? currentId;
  if (!currentIdEffective) {
    return {
      next: sorted.length > 0 ? sorted[0] ?? null : null,
      others: [],
    };
  }
  const current = sorted.find(i => i.id === currentIdEffective) ?? null;
  if (!current) return { next: null, others: sorted };
  const next: InstanceRef | null =
    sorted.find(i => i.plannedStart > current.plannedStart) ?? null;
  const others = sorted.filter(i => i.id !== current.id);
  return { next, others };
}
