import { resolveManualTransfer } from '../../src/domain/routine/transfer';

const ctx = {
  currentInstanceId: 'i1',
  nextInstanceId: 'i2',
  chosenInstanceId: 'i3',
  tomorrow: '2026-03-11',
};

describe('resolveManualTransfer', () => {
  it('deve mover para próxima rotina quando option é next_routine', () => {
    expect(resolveManualTransfer('next_routine', ctx)).toEqual({
      ok: true,
      value: { action: 'move', instanceId: 'i2' },
    });
  });

  it('deve mover para rotina escolhida quando option é choose_routine', () => {
    expect(resolveManualTransfer('choose_routine', ctx)).toEqual({
      ok: true,
      value: { action: 'move', instanceId: 'i3' },
    });
  });

  it('deve adiar para amanhã quando option é tomorrow', () => {
    expect(resolveManualTransfer('tomorrow', ctx)).toEqual({
      ok: true,
      value: { action: 'postpone', scheduledDate: '2026-03-11' },
    });
  });

  it('deve retornar status skipped quando option é ignore', () => {
    expect(resolveManualTransfer('ignore', ctx)).toEqual({
      ok: true,
      value: { action: 'status', status: 'skipped' },
    });
  });

  it('deve retornar status missed quando option é mark_missed', () => {
    expect(resolveManualTransfer('mark_missed', ctx)).toEqual({
      ok: true,
      value: { action: 'status', status: 'missed' },
    });
  });

  it('deve retornar erro no_next_routine quando nextInstanceId é null', () => {
    expect(
      resolveManualTransfer('next_routine', { ...ctx, nextInstanceId: null }),
    ).toEqual({
      ok: false,
      error: 'no_next_routine',
    });
  });

  it('deve retornar erro missing_instance quando chosenInstanceId é null', () => {
    expect(
      resolveManualTransfer('choose_routine', {
        ...ctx,
        chosenInstanceId: null,
      }),
    ).toEqual({
      ok: false,
      error: 'missing_instance',
    });
  });

  it('deve retornar erro same_instance quando chosenInstanceId é currentInstanceId', () => {
    expect(
      resolveManualTransfer('choose_routine', {
        ...ctx,
        chosenInstanceId: 'i1',
      }),
    ).toEqual({
      ok: false,
      error: 'same_instance',
    });
  });
});
