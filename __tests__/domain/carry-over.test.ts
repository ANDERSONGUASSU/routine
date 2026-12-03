import { decideCarry } from '../../src/domain/routine/carry-over';

describe('decideCarry', () => {
  it('deve retornar missed quando não recorrente com qualquer policy', () => {
    expect(
      decideCarry({
        isRecurring: false,
        policy: 'accumulate',
        carriedDays: 0,
        maxCarryDays: 7,
      }),
    ).toBe('missed');
    expect(
      decideCarry({
        isRecurring: false,
        policy: 'missed',
        carriedDays: 0,
        maxCarryDays: 7,
      }),
    ).toBe('missed');
  });

  it('deve retornar missed quando recorrente com policy missed', () => {
    expect(
      decideCarry({
        isRecurring: true,
        policy: 'missed',
        carriedDays: 0,
        maxCarryDays: 7,
      }),
    ).toBe('missed');
  });

  it('deve retornar carry quando recorrente accumulate e maxCarryDays é 0', () => {
    expect(
      decideCarry({
        isRecurring: true,
        policy: 'accumulate',
        carriedDays: 10,
        maxCarryDays: 0,
      }),
    ).toBe('carry');
  });

  it('deve retornar carry quando carriedDays 6 com teto 7', () => {
    expect(
      decideCarry({
        isRecurring: true,
        policy: 'accumulate',
        carriedDays: 6,
        maxCarryDays: 7,
      }),
    ).toBe('carry');
  });

  it('deve retornar missed quando carriedDays 7 com teto 7', () => {
    expect(
      decideCarry({
        isRecurring: true,
        policy: 'accumulate',
        carriedDays: 7,
        maxCarryDays: 7,
      }),
    ).toBe('missed');
  });

  it('deve retornar carry quando teto 1 com carriedDays 0', () => {
    expect(
      decideCarry({
        isRecurring: true,
        policy: 'accumulate',
        carriedDays: 0,
        maxCarryDays: 1,
      }),
    ).toBe('carry');
  });
});
