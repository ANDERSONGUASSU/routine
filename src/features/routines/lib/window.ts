export function formatMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(
    2,
    '0',
  )}`;
}

export function parseTime(value: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function crossesMidnight(startMin: number, endMin: number): boolean {
  return endMin <= startMin;
}

interface WindowLike {
  id: string;
  enabled: boolean;
  startMin: number;
  endMin: number;
}

function toIntervals(startMin: number, endMin: number): [number, number][] {
  if (endMin > startMin) return [[startMin, endMin]];
  return [
    [startMin, 24 * 60],
    [0, endMin],
  ];
}

function intervalsOverlap(a: [number, number], b: [number, number]): boolean {
  return a[0] < b[1] && b[0] < a[1];
}

export function hasOverlap(
  candidate: WindowLike,
  others: WindowLike[],
): boolean {
  const candidateIntervals = toIntervals(candidate.startMin, candidate.endMin);
  return others.some(other => {
    if (other.id === candidate.id || !other.enabled) return false;
    const otherIntervals = toIntervals(other.startMin, other.endMin);
    return candidateIntervals.some(ca =>
      otherIntervals.some(ob => intervalsOverlap(ca, ob)),
    );
  });
}
