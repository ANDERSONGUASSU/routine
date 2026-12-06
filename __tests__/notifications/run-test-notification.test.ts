import type {
  ActionRunner,
  MountedRef,
} from '../../src/features/notifications/hooks/useActionRunner';
import {
  runTestNotification,
  TEST_ERROR,
} from '../../src/features/notifications/hooks/run-test-notification';

interface Harness {
  run: jest.MockedFunction<ActionRunner>;
  task: () => Promise<void>;
  setSending: jest.Mock;
  setTestSent: jest.Mock;
}

function createHarness(done: boolean): Harness {
  return {
    run: jest.fn(
      async (_task: () => Promise<unknown>, _message: string) => done,
    ),
    task: jest.fn(async () => undefined),
    setSending: jest.fn(),
    setTestSent: jest.fn(),
  };
}

function withMounted(harness: Harness, current: boolean) {
  const mounted: MountedRef = { current };
  return runTestNotification(
    harness.run,
    harness.task,
    mounted,
    harness.setSending,
    harness.setTestSent,
  );
}

describe('runTestNotification', () => {
  it('deve chamar o runner com a task e TEST_ERROR quando invocado', async () => {
    const harness = createHarness(true);
    await withMounted(harness, true);
    expect(harness.run).toHaveBeenCalledWith(harness.task, TEST_ERROR);
  });

  it('deve ligar e desligar sending quando a montagem está ativa', async () => {
    const harness = createHarness(true);
    await withMounted(harness, true);
    expect(harness.setSending.mock.calls).toEqual([[true], [false]]);
  });

  it('deve marcar e desmarcar testSent conforme o resultado quando montado', async () => {
    const success = createHarness(true);
    const result = await withMounted(success, true);
    expect(success.setTestSent.mock.calls).toEqual([[false], [true]]);
    expect(result).toBe(true);

    const failure = createHarness(false);
    const failed = await withMounted(failure, true);
    expect(failure.setTestSent.mock.calls).toEqual([[false], [false]]);
    expect(failed).toBe(false);
  });

  it('deve evitar setSending e setTestSent quando desmontado', async () => {
    const harness = createHarness(true);
    const result = await withMounted(harness, false);
    expect(harness.setSending).not.toHaveBeenCalled();
    expect(harness.setTestSent).not.toHaveBeenCalled();
    expect(result).toBe(true);
  });

  it('deve retornar o resultado do runner quando desmontado', async () => {
    const harness = createHarness(false);
    const result = await withMounted(harness, false);
    expect(result).toBe(false);
    expect(harness.run).toHaveBeenCalledWith(harness.task, TEST_ERROR);
  });
});
