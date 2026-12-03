import { err, ok, type Result } from '../../core/result';
import { addLocalDays } from '../../core/dates';
import {
  resolveManualTransfer,
  type ManualTransferOption,
  type TransferPlan,
} from '../../domain/routine/transfer';
import {
  applyPlan,
  nextInstanceId,
  type TransferOccurrenceDeps,
} from './transfer-occurrence-apply';

export type { TransferOccurrenceDeps } from './transfer-occurrence-apply';

export interface TransferRequest {
  occurrenceId: string;
  currentInstanceId: string;
  option: ManualTransferOption;
  day: string;
  chosenInstanceId?: string | null;
}

export interface TransferOutcome {
  plan: TransferPlan;
  nextInstanceId: string | null;
}

export interface TransferOccurrenceService {
  transfer(req: TransferRequest): Promise<Result<TransferOutcome, string>>;
}

export function createTransferOccurrence(
  deps: TransferOccurrenceDeps,
): TransferOccurrenceService {
  return {
    async transfer(
      req: TransferRequest,
    ): Promise<Result<TransferOutcome, string>> {
      const occ = await deps.occurrences.getById(req.occurrenceId);
      if (occ === null) {
        return err('occurrence_not_found');
      }
      if (occ.status === 'done') {
        return err('occurrence_done');
      }
      const dayInstances = await deps.instances.listInstancesByDate(req.day);
      const nextId = nextInstanceId(dayInstances, req.currentInstanceId);
      const plan = resolveManualTransfer(req.option, {
        currentInstanceId: req.currentInstanceId,
        nextInstanceId: nextId,
        chosenInstanceId: req.chosenInstanceId ?? null,
        tomorrow: addLocalDays(req.day, 1),
      });
      if (!plan.ok) {
        return err(plan.error);
      }
      const applied = await applyPlan(deps, occ, plan.value, deps.clock.now());
      if (!applied.ok) {
        return applied;
      }
      return ok({ plan: plan.value, nextInstanceId: nextId });
    },
  };
}
