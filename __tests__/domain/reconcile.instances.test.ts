import { reconcile } from '../../src/domain/routine/reconcile';
import { fakeDeps, localTime, makeInstance, TODAY } from './support/fixtures';

const NOW = localTime(0, 12);

describe('reconcile (instâncias)', () => {
  it('deve salvar quando o estado derivado muda', async () => {
    const instance = makeInstance({ id: 'a', state: 'waiting' });
    const { deps, log } = fakeDeps({ instances: [instance] });
    await reconcile(NOW, deps);

    expect(log.saved).toEqual([{ id: 'a', state: 'completed', now: NOW }]);
  });

  it('deve não salvar quando o estado derivado é igual ao persistido', async () => {
    const instance = makeInstance({ id: 'a', state: 'completed' });
    const { deps, log } = fakeDeps({ instances: [instance] });
    await reconcile(NOW, deps);

    expect(log.saved).toEqual([]);
  });

  it('deve salvar closed_pending quando há pendência depois do fim', async () => {
    const instance = makeInstance({ id: 'a', state: 'running' });
    const { deps, log } = fakeDeps({
      instances: [instance],
      pending: { a: 2 },
    });
    await reconcile(NOW, deps);

    expect(log.saved).toEqual([{ id: 'a', state: 'closed_pending', now: NOW }]);
  });

  it('deve consultar pendências por instância quando há várias no dia', async () => {
    const done = makeInstance({ id: 'done', state: 'completed' });
    const pending = makeInstance({ id: 'pending', state: 'running' });
    const { deps, log } = fakeDeps({
      instances: [done, pending],
      pending: { pending: 1 },
    });
    await reconcile(NOW, deps);

    expect(log.saved.map(entry => entry.id)).toEqual(['pending']);
    expect(log.saved[0]?.state).toBe('closed_pending');
  });

  it('deve reconciliar instâncias de dias anteriores no catch-up', async () => {
    const past = makeInstance({
      id: 'past',
      localDate: '2026-03-09',
      plannedStart: localTime(-1, 8),
      plannedEnd: localTime(-1, 9),
      state: 'waiting',
    });
    const { deps, log } = fakeDeps({ last: '2026-03-09', instances: [past] });
    await reconcile(NOW, deps);

    expect(log.saved).toEqual([{ id: 'past', state: 'completed', now: NOW }]);
    expect(log.lastDates).toEqual([TODAY]);
  });

  it('deve ser idempotente quando roda duas vezes com o mesmo now', async () => {
    const instance = makeInstance({ id: 'a', state: 'running' });
    const { deps, log } = fakeDeps({ instances: [instance] });

    await reconcile(NOW, deps);
    await reconcile(NOW, deps);

    expect(log.saved).toHaveLength(1);
    expect(log.materialized).toEqual([TODAY, TODAY]);
    expect(log.lastDates).toEqual([TODAY, TODAY]);
  });

  it('deve manter terminal persistido ao reconciliar de novo', async () => {
    const instance = makeInstance({ id: 'a', state: 'closed_pending' });
    const { deps, log } = fakeDeps({ instances: [instance] });
    await reconcile(NOW, deps);

    expect(log.saved).toEqual([]);
  });
});
