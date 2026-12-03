export interface CompletionInput {
  totalRequired: number;
  pendingRequired: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function completionRate(input: CompletionInput): number {
  const total = Math.max(0, Math.trunc(input.totalRequired));
  if (total === 0) {
    return 1;
  }
  const pending = clamp(Math.trunc(input.pendingRequired), 0, total);
  return (total - pending) / total;
}

export function progressLabel(rate: number): string {
  return `${Math.round(clamp(rate, 0, 1) * 100)}%`;
}
