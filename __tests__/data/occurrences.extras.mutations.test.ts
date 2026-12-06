import { rowById, setupExtras } from './support/occurrences-extras-support';
import { makeOccurrence, NOW } from '../support/fixtures';

describe('occurrences extras repository (mutations)', () => {
  it('deve mover ocorrencia quando moveToInstance', async () => {
    const { driver, repos } = await setupExtras();
    await repos.occurrences.insertOccurrence(makeOccurrence({ id: 'o1' }));
    await repos.occurrences.moveToInstance('o1', 'instance-2', NOW + 1000);
    const row = await rowById(driver, 'o1');
    expect(row?.routine_instance_id).toBe('instance-2');
    expect(row?.updated_at).toBe(NOW + 1000);
    await driver.close();
  });

  it('deve limpar instancia quando moveToInstance recebe null', async () => {
    const { driver, repos } = await setupExtras();
    await repos.occurrences.insertOccurrence(makeOccurrence({ id: 'o1' }));
    await repos.occurrences.moveToInstance('o1', null, NOW);
    expect((await rowById(driver, 'o1'))?.routine_instance_id).toBeNull();
    await driver.close();
  });

  it('deve atualizar data agendada quando setScheduledDate', async () => {
    const { driver, repos } = await setupExtras();
    await repos.occurrences.insertOccurrence(makeOccurrence({ id: 'o1' }));
    await repos.occurrences.setScheduledDate('o1', '2026-05-25', NOW + 500);
    const row = await rowById(driver, 'o1');
    expect(row?.scheduled_date).toBe('2026-05-25');
    expect(row?.updated_at).toBe(NOW + 500);
    await driver.close();
  });

  it('deve contar carry pendentes quando countPendingCarryByTask', async () => {
    const { driver, repos } = await setupExtras();
    await repos.occurrences.insertOccurrence(
      makeOccurrence({ id: 'carry-1', kind: 'carry' }),
    );
    await repos.occurrences.insertOccurrence(
      makeOccurrence({ id: 'carry-done', kind: 'carry', status: 'done' }),
    );
    await repos.occurrences.insertOccurrence(
      makeOccurrence({ id: 'regular', kind: 'regular' }),
    );
    expect(await repos.occurrences.countPendingCarryByTask('task-1')).toBe(1);
    expect(
      await repos.occurrences.countPendingCarryByTask('task-missing'),
    ).toBe(0);
    await driver.close();
  });
});
