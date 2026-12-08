import type { BlockedAppPolicy } from './policy.types';
import { expandWindow, mergeIntervals } from './window-intervals';
import type { AbsoluteInterval } from './window-intervals';

export interface ResolvedSegment {
  start: number;
  end: number;
  packages: string[];
}

interface AppIntervals {
  packageName: string;
  intervals: AbsoluteInterval[];
}

function covers(
  intervals: readonly AbsoluteInterval[],
  start: number,
  end: number,
): boolean {
  return intervals.some(item => item.start <= start && item.end >= end);
}

function appIntervals(
  app: BlockedAppPolicy,
  instanceStart: number,
  instanceEnd: number,
  routineId: string,
): AbsoluteInterval[] {
  if (app.scope === 'all') {
    return [{ start: instanceStart, end: instanceEnd }];
  }
  if (app.scope === 'routines') {
    return app.routineIds.includes(routineId)
      ? [{ start: instanceStart, end: instanceEnd }]
      : [];
  }
  const expanded = app.windows.flatMap(window =>
    expandWindow(window, instanceStart, instanceEnd),
  );
  return mergeIntervals(expanded);
}

export function resolveScope(
  apps: readonly BlockedAppPolicy[],
  allowlist: readonly string[],
  instanceStart: number,
  instanceEnd: number,
  routineId: string,
): ResolvedSegment[] {
  if (instanceEnd <= instanceStart) return [];
  const denied = new Set(allowlist);
  const seen = new Set<string>();
  const active: AppIntervals[] = [];
  for (const app of apps) {
    if (!app.enabled || denied.has(app.packageName)) continue;
    if (seen.has(app.packageName)) continue;
    const intervals = appIntervals(app, instanceStart, instanceEnd, routineId);
    if (intervals.length > 0) {
      seen.add(app.packageName);
      active.push({ packageName: app.packageName, intervals });
    }
  }
  if (active.length === 0) return [];

  const points = new Set<number>();
  for (const entry of active) {
    for (const interval of entry.intervals) {
      points.add(interval.start);
      points.add(interval.end);
    }
  }
  const sorted = [...points].sort((a, b) => a - b);
  const segments: ResolvedSegment[] = [];
  for (let i = 0; i < sorted.length - 1; i += 1) {
    const start = sorted[i];
    const end = sorted[i + 1];
    if (start === undefined || end === undefined || end <= start) continue;
    const packages = active
      .filter(entry => covers(entry.intervals, start, end))
      .map(entry => entry.packageName)
      .sort();
    if (packages.length > 0) {
      segments.push({ start, end, packages });
    }
  }
  return segments;
}
