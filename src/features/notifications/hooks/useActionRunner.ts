import { useCallback } from 'react';

export type MountedRef = { readonly current: boolean };

export type ActionRunner = (
  task: () => Promise<unknown>,
  message: string,
) => Promise<boolean>;

export function useActionRunner(
  mounted: MountedRef,
  setError: (value: string | null) => void,
): ActionRunner {
  return useCallback(
    async (task, message) => {
      try {
        await task();
        if (mounted.current) setError(null);
        return true;
      } catch {
        if (mounted.current) setError(message);
        return false;
      }
    },
    [mounted, setError],
  );
}
