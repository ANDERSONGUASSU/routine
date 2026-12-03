import { reconcile } from '../../src/domain/routine/reconcile';
import { fakeDeps, localTime, TODAY } from './support/fixtures';

const NOW = localTime(0, 12);

describe('reconcile (dias)', () => {
  it('deve reconciliar só hoje quando não há data anterior', async () => {
    const { deps, log } = fakeDeps();
    await reconcile(NOW, deps);

    expect(log.materialized).toEqual([TODAY]);
    expect(log.listed).toEqual([TODAY]);
    expect(log.lastDates).toEqual([TODAY]);
  });

  it('deve reconciliar só hoje quando a última data é hoje', async () => {
    const { deps, log } = fakeDeps({ last: TODAY });
    await reconcile(NOW, deps);

    expect(log.materialized).toEqual([TODAY]);
  });

  it('deve fazer catch-up em ordem quando há dias pendentes', async () => {
    const { deps, log } = fakeDeps({ last: '2026-03-08' });
    await reconcile(NOW, deps);

    expect(log.materialized).toEqual(['2026-03-08', '2026-03-09', TODAY]);
    expect(log.listed).toEqual(['2026-03-08', '2026-03-09', TODAY]);
    expect(log.lastDates).toEqual([TODAY]);
  });

  it('deve reconciliar só hoje quando a última data está no futuro', async () => {
    const { deps, log } = fakeDeps({ last: '2026-03-12' });
    await reconcile(NOW, deps);

    expect(log.materialized).toEqual([TODAY]);
    expect(log.lastDates).toEqual([TODAY]);
  });

  it('deve chamar onReconciled uma vez com now e hoje', async () => {
    const { deps, log } = fakeDeps();
    await reconcile(NOW, deps);

    expect(log.reconciled).toEqual([{ at: NOW, today: TODAY }]);
  });

  it('deve concluir sem callback quando onReconciled é opcional', async () => {
    const { deps, log } = fakeDeps({ withCallback: false });
    await expect(reconcile(NOW, deps)).resolves.toBeUndefined();

    expect(log.reconciled).toEqual([]);
    expect(log.lastDates).toEqual([TODAY]);
  });
});
