import { err, ok, type Result } from '../../core/result';

export type ManualTransferOption =
  | 'next_routine'
  | 'choose_routine'
  | 'tomorrow'
  | 'ignore'
  | 'mark_missed';

export interface TransferContext {
  currentInstanceId: string;
  nextInstanceId: string | null;
  chosenInstanceId: string | null;
  tomorrow: string;
}

export type TransferPlan =
  | { action: 'move'; instanceId: string }
  | { action: 'postpone'; scheduledDate: string }
  | { action: 'status'; status: 'skipped' | 'missed' };

export function resolveManualTransfer(
  option: ManualTransferOption,
  ctx: TransferContext,
): Result<TransferPlan, string> {
  switch (option) {
    case 'next_routine':
      return ctx.nextInstanceId === null
        ? err('no_next_routine')
        : ok({ action: 'move', instanceId: ctx.nextInstanceId });
    case 'choose_routine':
      if (ctx.chosenInstanceId === null) {
        return err('missing_instance');
      }
      if (ctx.chosenInstanceId === ctx.currentInstanceId) {
        return err('same_instance');
      }
      return ok({ action: 'move', instanceId: ctx.chosenInstanceId });
    case 'tomorrow':
      return ok({ action: 'postpone', scheduledDate: ctx.tomorrow });
    case 'ignore':
      return ok({ action: 'status', status: 'skipped' });
    case 'mark_missed':
      return ok({ action: 'status', status: 'missed' });
  }
}
