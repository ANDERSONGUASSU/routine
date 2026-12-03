import { startOfLocalDate, toLocalDate } from '../../src/core/dates';

const midnight = (year: number, month: number, day: number): number =>
  new Date(year, month - 1, day, 0, 0, 0, 0).getTime();

describe('startOfLocalDate', () => {
  it('deve retornar a meia-noite local da data', () => {
    expect(startOfLocalDate('2026-03-10')).toBe(midnight(2026, 3, 10));
  });

  it('deve preservar a data quando convertida de volta para local date', () => {
    expect(toLocalDate(startOfLocalDate('2026-03-10'))).toBe('2026-03-10');
  });
});
