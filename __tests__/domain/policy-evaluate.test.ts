import { readFileSync } from 'node:fs';
import path from 'node:path';
import { evaluate } from '../../src/domain/blocking/evaluate';
import type { PolicySnapshotLike } from '../../src/domain/blocking/evaluate';

interface FixtureCase {
  name: string;
  pkg: string;
  now?: number;
  snapshot?: PolicySnapshotLike | null;
  expected: {
    outcome: 'allow' | 'block';
    reason?: string;
    instanceId?: string;
    routineId?: string;
  };
}

interface Fixture {
  now: number;
  snapshot: PolicySnapshotLike;
  cases: FixtureCase[];
}

const fixture = JSON.parse(
  readFileSync(
    path.join(__dirname, '../../fixtures/policy/decisions.json'),
    'utf8',
  ),
) as Fixture;

function snapshotFor(testCase: FixtureCase): PolicySnapshotLike | null {
  return 'snapshot' in testCase ? testCase.snapshot ?? null : fixture.snapshot;
}

describe('policy evaluate', () => {
  it.each(fixture.cases)('deve $name quando avaliado', testCase => {
    const decision = evaluate(
      testCase.now ?? fixture.now,
      testCase.pkg,
      snapshotFor(testCase),
    );
    const expected = testCase.expected;

    if (expected.outcome === 'block') {
      expect(decision.outcome).toBe('block');
      if (decision.outcome !== 'block') return;
      expect(decision.reason).toBe('PENDING_REQUIRED');
      expect(decision.segment.instanceId).toBe(expected.instanceId);
      expect(decision.segment.routineId).toBe(expected.routineId);
      return;
    }

    expect(decision).toEqual({ outcome: 'allow', reason: expected.reason });
  });
});
