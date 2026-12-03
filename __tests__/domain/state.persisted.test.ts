import {
  persistedStateFor,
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

describe('persistedStateFor', () => {
  it('deve retornar waiting quando now é anterior ao início mesmo com persistido terminal', () => {
    const state = input({ now: START - 1, persisted: 'completed' });
    expect(persistedStateFor(state)).toBe('waiting');
  });

  it('deve retornar running quando está dentro da janela com pendência', () => {
    const state = input({
      now: START + 1,
      pendingRequired: 1,
      persisted: 'completed',
    });
    expect(persistedStateFor(state)).toBe('running');
  });

  it('deve retornar completed quando está dentro da janela sem pendência', () => {
    expect(
      persistedStateFor(input({ now: START + 1, persisted: 'running' })),
    ).toBe('completed');
  });

  it('deve retornar closed_pending quando now é o fim com pendência', () => {
    const state = input({ now: END, pendingRequired: 2, persisted: 'waiting' });
    expect(persistedStateFor(state)).toBe('closed_pending');
  });

  it('deve retornar completed quando now é o fim sem pendência', () => {
    expect(persistedStateFor(input({ now: END, persisted: 'running' }))).toBe(
      'completed',
    );
  });

  it('deve manter closed_pending quando terminal sem pendência depois do fim', () => {
    expect(
      persistedStateFor(input({ now: END + 1, persisted: 'closed_pending' })),
    ).toBe('closed_pending');
  });

  it('deve manter skipped quando terminal depois do fim', () => {
    expect(
      persistedStateFor(input({ now: END + 1, persisted: 'skipped' })),
    ).toBe('skipped');
  });

  it('deve manter completed quando terminal com pendência depois do fim', () => {
    const state = input({
      now: END + 1,
      pendingRequired: 4,
      persisted: 'completed',
    });
    expect(persistedStateFor(state)).toBe('completed');
  });
});
