import type { Clock } from '../../../core/clock';
import type { Repositories } from '../../../data/composition';
import type { RoutineBridge } from '../../../native/routine';

export type PolicySyncRepositories = Pick<
  Repositories,
  | 'routines'
  | 'instances'
  | 'occurrences'
  | 'blockedApps'
  | 'blockingExceptions'
  | 'settings'
>;

export interface PolicySyncDeps {
  clock: Clock;
  repositories: PolicySyncRepositories;
  materializeDay(day: string): Promise<void>;
  bridge: Pick<RoutineBridge, 'writePolicySnapshot'>;
}

export interface PolicySyncResult {
  written: boolean;
  segmentCount: number;
  droppedSegments: number;
  droppedPackages: number;
  error?: string;
}
