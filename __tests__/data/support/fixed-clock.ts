import type { Clock } from '../../../src/core/clock';
import { createIdGenerator, type IdGenerator } from '../../../src/core/ids';

// Deterministic time and ids: no Date.now() or Math.random() in tests.
export const NOW = 1_780_000_000_000;

export const fixedClock: Clock = { now: () => NOW };

export function deterministicIds(): IdGenerator {
  return createIdGenerator(() => 0);
}
