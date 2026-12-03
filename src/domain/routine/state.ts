import type { RoutineInstanceState } from './types';

export type DerivedRoutineState =
  | 'waiting_start'
  | 'running'
  | 'completed_early'
  | 'closed_with_pending'
  | 'completed';

export interface RoutineStateInput {
  now: number;
  plannedStart: number;
  plannedEnd: number;
  pendingRequired: number;
  persisted: RoutineInstanceState;
}

function isTerminal(state: RoutineInstanceState): boolean {
  return (
    state === 'completed' || state === 'closed_pending' || state === 'skipped'
  );
}

// There is no derived "skipped" state; a skipped instance behaves as terminal/completed.
function derivedTerminal(
  state: RoutineInstanceState,
): DerivedRoutineState | null {
  if (state === 'completed') {
    return 'completed';
  }
  if (state === 'closed_pending') {
    return 'closed_with_pending';
  }
  if (state === 'skipped') {
    return 'completed';
  }
  return null;
}

export function deriveRoutineState(
  input: RoutineStateInput,
): DerivedRoutineState {
  if (input.now < input.plannedStart) {
    return 'waiting_start';
  }
  if (input.now < input.plannedEnd) {
    return input.pendingRequired === 0 ? 'completed_early' : 'running';
  }
  return (
    derivedTerminal(input.persisted) ??
    (input.pendingRequired > 0 ? 'closed_with_pending' : 'completed')
  );
}

export function persistedStateFor(
  input: RoutineStateInput,
): RoutineInstanceState {
  if (input.now < input.plannedStart) {
    return 'waiting';
  }
  if (input.now < input.plannedEnd) {
    return input.pendingRequired === 0 ? 'completed' : 'running';
  }
  if (isTerminal(input.persisted)) {
    return input.persisted;
  }
  return input.pendingRequired > 0 ? 'closed_pending' : 'completed';
}
