export const POLICY_SCHEMA_VERSION = 2;
export const MAX_SEGMENTS = 200;
export const MAX_PACKAGES_PER_SEGMENT = 500;
export const MAX_AGE_MS = 24 * 60 * 60 * 1000;
export const CLOCK_SKEW_MS = 5 * 60 * 1000;
export const HORIZON_LOOKBACK_MS = 60 * 60 * 1000;
export const HORIZON_LOOKAHEAD_MS = 36 * 60 * 60 * 1000;

export type BlockedAppScope = 'all' | 'routines' | 'schedule';

export interface PolicyWindow {
  /** Weekday bitmask, Monday = bit 0 and Sunday = bit 6. */
  days: number;
  /** Local minutes from midnight, 0..1439. */
  startMin: number;
  /** Local minutes from midnight, 0..1439. `endMin <= startMin` crosses midnight. */
  endMin: number;
}

export interface BlockedAppPolicy {
  packageName: string;
  enabled: boolean;
  scope: BlockedAppScope;
  /** Routines that this app blocks when `scope` is `routines`. */
  routineIds: readonly string[];
  /** Windows that this app blocks when `scope` is `schedule`. */
  windows: readonly PolicyWindow[];
}

export interface SnapshotInstance {
  id: string;
  routineId: string;
  routineName: string;
  /** False for a disabled routine or a routine that opted out of blocking. */
  blocking: boolean;
  start: number;
  end: number;
  requiredTotal: number;
  requiredPending: number;
  pendingTitles: readonly string[];
  message: string;
}

export interface PolicySegment {
  start: number;
  end: number;
  instanceId: string;
  routineId: string;
  routineName: string;
  requiredTotal: number;
  requiredPending: number;
  pendingTitles: readonly string[];
  message: string;
  packages: readonly string[];
}

export interface PolicySnapshotV2 {
  schemaVersion: typeof POLICY_SCHEMA_VERSION;
  generatedAt: number;
  timezone: string;
  horizonEnd: number;
  pausedUntil: number | null;
  allowlist: readonly string[];
  segments: readonly PolicySegment[];
}

export type AllowReason =
  | 'ALLOWLIST'
  | 'FAIL_OPEN'
  | 'STALE'
  | 'EXCEPTION'
  | 'PAUSED'
  | 'NO_ACTIVE_SEGMENT'
  | 'NOT_SELECTED'
  | 'ALL_REQUIRED_DONE';

export type BlockReason = 'PENDING_REQUIRED';

export type PolicyDecision =
  | { outcome: 'allow'; reason: AllowReason }
  | { outcome: 'block'; reason: BlockReason; segment: PolicySegment };

export interface BuildSnapshotInput {
  now: number;
  timezone: string;
  horizonEnd: number;
  pausedUntil: number | null;
  allowlist: readonly string[];
  apps: readonly BlockedAppPolicy[];
  instances: readonly SnapshotInstance[];
  maxSegments?: number;
  maxPackages?: number;
}

export interface BuildSnapshotResult {
  snapshot: PolicySnapshotV2;
  droppedSegments: number;
  droppedPackages: number;
}
