import type { ActionRunner, MountedRef } from './useActionRunner';

export const TEST_ERROR = 'Não foi possível enviar a notificação de teste.';

export async function runTestNotification(
  run: ActionRunner,
  task: () => Promise<void>,
  mounted: MountedRef,
  setSending: (value: boolean) => void,
  setTestSent: (value: boolean) => void,
): Promise<boolean> {
  if (mounted.current) {
    setSending(true);
    setTestSent(false);
  }
  const done = await run(task, TEST_ERROR);
  if (mounted.current) {
    setSending(false);
    setTestSent(done);
  }
  return done;
}
