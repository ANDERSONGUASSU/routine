import type { CarryOverPolicy } from './tasks.types';

export interface CarryDecisionInput {
  isRecurring: boolean;
  policy: CarryOverPolicy;
  carriedDays: number;
  maxCarryDays: number;
}

export function decideCarry(input: CarryDecisionInput): 'carry' | 'missed' {
  if (!input.isRecurring) {
    return 'missed';
  }
  if (input.policy === 'missed') {
    return 'missed';
  }
  if (input.maxCarryDays > 0 && input.carriedDays >= input.maxCarryDays) {
    return 'missed';
  }
  return 'carry';
}
