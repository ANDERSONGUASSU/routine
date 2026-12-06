import { setupExtras } from './support/occurrences-extras-support';
import { makeOccurrence, NOW } from '../support/fixtures';

describe('occurrences extras repository (read)', () => {
  it('deve retornar ocorrencia quando getById encontra', async () => {
    const { driver, repos } = await setupExtras();
    await repos.occurrences.insertOccurrence(makeOccurrence({ id: 'o1' }));
    const occ = await repos.occurrences.getById('o1');
    expect(occ?.id).toBe('o1');
    expect(occ?.taskId).toBe('task-1');
    await driver.close();
  });

  it('deve retornar null quando getById nao encontra', async () => {
    const { driver, repos } = await setupExtras();
    expect(await repos.occurrences.getById('missing')).toBeNull();
    await driver.close();
  });

  it('deve listar pendentes da instancia quando listPendingByInstance', async () => {
    const { driver, repos } = await setupExtras();
    await repos.occurrences.insertOccurrence(makeOccurrence({ id: 'pending' }));
    await repos.occurrences.insertOccurrence(
      makeOccurrence({ id: 'done', status: 'done', completedAt: NOW }),
    );
    await repos.occurrences.insertOccurrence(
      makeOccurrence({ id: 'other', routineInstanceId: 'instance-2' }),
    );
    const pending = await repos.occurrences.listPendingByInstance('instance-1');
    expect(pending.map(o => o.id)).toEqual(['pending']);
    expect(pending[0]?.title).toBe('Task');
    expect(pending[0]?.isRequired).toBe(true);
    await driver.close();
  });
});
