import type { BlockedAppPolicy } from '../../../domain/blocking/policy.types';
import type { BlockedApp } from '../../../domain/routine/types';

/**
 * Exceptions come from `blocking_exceptions`. The lateral scope tables
 * (`blocked_app_routines`, `blocked_app_windows`) arrive with phase 4, stage 6;
 * until then `all`, disabled apps and the app-level scope are represented.
 */
export function toBlockedAppPolicies(
  apps: readonly BlockedApp[],
): BlockedAppPolicy[] {
  return apps.map(app => ({
    packageName: app.packageName,
    enabled: app.enabled,
    scope: app.scope,
    routineIds: [],
    windows: [],
  }));
}
