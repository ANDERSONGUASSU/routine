export type BlockedAppScope = 'all' | 'routines' | 'schedule';

export interface BlockedApp {
  packageName: string;
  label: string;
  enabled: boolean;
  scope: BlockedAppScope;
  createdAt: number;
}
