import { createCloseInstance } from '../../src/data/routines/close-instance';
import { makeInstance, makeOccurrence } from '../support/fixtures';
import { makeCloseFakes } from './support/close-instance-fakes';
import { NOW } from './support/fixed-clock';

const current = makeInstance({ id: 'i1' });
const next = makeInstance({ id: 'i2' });

describe('closeInstance (rotina intermediária)', () => {
  it('deve mover todas as pendências quando existe próxima instância no dia', async () => {
    const pending = [
      makeOccurrence({ id: 'o1', routineInstanceId: 'i1' }),
      makeOccurrence({ id: 'o2', routineInstanceId: 'i1' }),
    ];
    const { deps, log, occurrences } = makeCloseFakes({ pending });

    await createCloseInstance(deps).close(current, next);

    expect(log.moved).toEqual([
      { id: 'o1', instanceId: 'i2', now: NOW },
      { id: 'o2', instanceId: 'i2', now: NOW },
    ]);
    expect(log.status).toEqual([]);
    expect(log.inserted).toEqual([]);
    expect(occurrences.map(item => item.status)).toEqual([
      'pending',
      'pending',
    ]);
  });

  it('deve manter status original quando move para a próxima instância', async () => {
    const pending = [makeOccurrence({ id: 'o1', routineInstanceId: 'i1' })];
    const { deps, occurrences } = makeCloseFakes({ pending });

    await createCloseInstance(deps).close(current, next);

    expect(occurrences[0]?.routineInstanceId).toBe('i2');
    expect(occurrences[0]?.status).toBe('pending');
  });

  it('deve não tocar em nada quando não há pendências', async () => {
    const { deps, log } = makeCloseFakes({ pending: [] });

    await createCloseInstance(deps).close(current, next);

    expect(log).toEqual({
      status: [],
      moved: [],
      rescheduled: [],
      inserted: [],
      materialized: [],
    });
  });
});
