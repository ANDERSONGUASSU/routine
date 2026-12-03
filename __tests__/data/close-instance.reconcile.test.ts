import { reconcile } from '../../src/domain/routine/reconcile';
import { fakeDeps, localTime, makeInstance } from '../domain/support/fixtures';

const NOW = localTime(0, 12);

describe('reconcile (fechamento de rotina)', () => {
  it('deve chamar closeInstance com a próxima instância quando vira closed_pending', async () => {
    const first = makeInstance({
      id: 'a',
      state: 'running',
      plannedStart: localTime(0, 8),
      plannedEnd: localTime(0, 9),
    });
    const next = makeInstance({
      id: 'b',
      state: 'waiting',
      plannedStart: localTime(0, 10),
      plannedEnd: localTime(0, 11),
    });
    const calls: { id: string; next: string | null }[] = [];
    const { deps } = fakeDeps({ instances: [first, next], pending: { a: 1 } });
    deps.closeInstance = async (instance, nextInstance) => {
      calls.push({ id: instance.id, next: nextInstance?.id ?? null });
    };

    await reconcile(NOW, deps);

    expect(calls).toEqual([{ id: 'a', next: 'b' }]);
  });

  it('deve não chamar closeInstance quando a rotina conclui', async () => {
    const instance = makeInstance({ id: 'a', state: 'running' });
    const calls: string[] = [];
    const { deps, log } = fakeDeps({ instances: [instance] });
    deps.closeInstance = async item => {
      calls.push(item.id);
    };

    await reconcile(NOW, deps);

    expect(calls).toEqual([]);
    expect(log.saved).toEqual([{ id: 'a', state: 'completed', now: NOW }]);
  });

  it('deve não chamar closeInstance quando a rotina já está completed', async () => {
    const instance = makeInstance({ id: 'a', state: 'completed' });
    const calls: string[] = [];
    const { deps } = fakeDeps({ instances: [instance] });
    deps.closeInstance = async item => {
      calls.push(item.id);
    };

    await reconcile(NOW, deps);

    expect(calls).toEqual([]);
  });
});
