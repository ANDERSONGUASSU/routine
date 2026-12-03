import {
  deriveRoutineState,
  type RoutineStateInput,
} from '../../src/domain/routine/state';

const START = 1_000_000;
const END = 1_060_000;

function input(overrides: Partial<RoutineStateInput> = {}): RoutineStateInput {
  return {
    now: START,
    plannedStart: START,
    plannedEnd: END,
    pendingRequired: 0,
    persisted: 'waiting',
    ...overrides,
  };
}

describe('deriveRoutineState', () => {
  it('deve retornar waiting_start quando now é anterior ao início', () => {
    expect(
      deriveRoutineState(input({ now: START - 1, pendingRequired: 2 })),
    ).toBe('waiting_start');
  });

  it('deve retornar running quando now é exatamente o início com pendência', () => {
    expect(deriveRoutineState(input({ now: START, pendingRequired: 1 }))).toBe(
      'running',
    );
  });

  it('deve retornar completed_early quando está dentro da janela sem pendência', () => {
    expect(deriveRoutineState(input({ now: START + 1 }))).toBe(
      'completed_early',
    );
  });

  it('deve retornar completed_early quando persistido é completed dentro da janela', () => {
    const state = input({ now: START + 500, persisted: 'completed' });
    expect(deriveRoutineState(state)).toBe('completed_early');
  });

  it('deve retornar running quando persistido é completed dentro da janela com pendência', () => {
    const state = input({
      now: START + 500,
      pendingRequired: 1,
      persisted: 'completed',
    });
    expect(deriveRoutineState(state)).toBe('running');
  });

  it('deve retornar closed_with_pending quando now é exatamente o fim com pendência', () => {
    const state = input({ now: END, pendingRequired: 1, persisted: 'running' });
    expect(deriveRoutineState(state)).toBe('closed_with_pending');
  });

  it('deve retornar completed quando now é exatamente o fim sem pendência', () => {
    expect(deriveRoutineState(input({ now: END, persisted: 'running' }))).toBe(
      'completed',
    );
  });

  it('deve manter completed quando terminal persistido tem pendência depois do fim', () => {
    const state = input({
      now: END + 1,
      pendingRequired: 3,
      persisted: 'completed',
    });
    expect(deriveRoutineState(state)).toBe('completed');
  });

  it('deve manter closed_with_pending quando terminal persistido não tem pendência', () => {
    const state = input({ now: END + 1, persisted: 'closed_pending' });
    expect(deriveRoutineState(state)).toBe('closed_with_pending');
  });

  it('deve tratar skipped como completed depois do fim', () => {
    expect(
      deriveRoutineState(input({ now: END + 1, persisted: 'skipped' })),
    ).toBe('completed');
  });

  it('deve derivar closed_with_pending quando persistido é waiting e há pendência', () => {
    const state = input({
      now: END + 1,
      pendingRequired: 2,
      persisted: 'waiting',
    });
    expect(deriveRoutineState(state)).toBe('closed_with_pending');
  });
});
