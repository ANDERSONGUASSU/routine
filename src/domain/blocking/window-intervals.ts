import type { PolicyWindow } from './policy.types';

export interface AbsoluteInterval {
  start: number;
  end: number;
}

function weekdayBit(epochMs: number): number {
  const day = new Date(epochMs).getDay();
  return (day + 6) % 7;
}

function localDayStart(epochMs: number): Date {
  const d = new Date(epochMs);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

function atMinute(dayStart: Date, minute: number, dayOffset: number): number {
  return new Date(
    dayStart.getFullYear(),
    dayStart.getMonth(),
    dayStart.getDate() + dayOffset,
    0,
    minute,
    0,
    0,
  ).getTime();
}

function clip(
  start: number,
  end: number,
  rangeStart: number,
  rangeEnd: number,
): AbsoluteInterval | null {
  const s = Math.max(start, rangeStart);
  const e = Math.min(end, rangeEnd);
  return s < e ? { start: s, end: e } : null;
}

export function expandWindow(
  window: PolicyWindow,
  rangeStart: number,
  rangeEnd: number,
): AbsoluteInterval[] {
  const intervals: AbsoluteInterval[] = [];
  const cursor = localDayStart(rangeStart - 24 * 60 * 60 * 1000);
  const limit = rangeEnd + 24 * 60 * 60 * 1000;
  for (let t = cursor.getTime(); t <= limit; ) {
    const day = new Date(t);
    const bit = weekdayBit(t);
    if ((window.days & (1 << bit)) !== 0) {
      const start = atMinute(day, window.startMin, 0);
      const crosses = window.endMin <= window.startMin;
      const end = atMinute(day, window.endMin, crosses ? 1 : 0);
      const hit = clip(start, end, rangeStart, rangeEnd);
      if (hit) intervals.push(hit);
    }
    const next = new Date(
      day.getFullYear(),
      day.getMonth(),
      day.getDate() + 1,
      0,
      0,
      0,
      0,
    ).getTime();
    if (next === t) break;
    t = next;
  }
  return intervals;
}

export function mergeIntervals(
  intervals: readonly AbsoluteInterval[],
): AbsoluteInterval[] {
  if (intervals.length === 0) return [];
  const sorted = [...intervals].sort(
    (a, b) => a.start - b.start || a.end - b.end,
  );
  const merged: AbsoluteInterval[] = [];
  for (const item of sorted) {
    const last = merged[merged.length - 1];
    if (last && item.start <= last.end) {
      if (item.end > last.end) last.end = item.end;
    } else {
      merged.push({ start: item.start, end: item.end });
    }
  }
  return merged;
}
