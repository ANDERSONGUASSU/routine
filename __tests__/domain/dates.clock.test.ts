import { minutesToClock } from '../../src/core/dates';

describe('minutesToClock', () => {
  it('deve formatar minutos simples', () => {
    expect(minutesToClock(0)).toBe('00:00');
    expect(minutesToClock(90)).toBe('01:30');
    expect(minutesToClock(1439)).toBe('23:59');
  });

  it('deve dar a volta no dia quando passa de 1440', () => {
    expect(minutesToClock(1440)).toBe('00:00');
    expect(minutesToClock(1500)).toBe('01:00');
    expect(minutesToClock(1530)).toBe('01:30');
  });

  it('deve normalizar minutos negativos', () => {
    expect(minutesToClock(-1)).toBe('23:59');
    expect(minutesToClock(-30)).toBe('23:30');
    expect(minutesToClock(-1440)).toBe('00:00');
  });

  it('deve truncar minutos fracionários', () => {
    expect(minutesToClock(90.9)).toBe('01:30');
    expect(minutesToClock(59.9)).toBe('00:59');
  });
});
