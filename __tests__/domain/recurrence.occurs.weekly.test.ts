import { occursOn } from '../../src/domain/recurrence/rrule';
import { rule } from './support/recurrence-fixtures';

describe('occursOn — WEEKLY', () => {
  it('deve considerar a semana começando na segunda quando dtstart é domingo', () => {
    const mondays = rule({ freq: 'WEEKLY', byDay: ['MO'] });
    // 2026-03-01 é domingo; a segunda seguinte é 2026-03-02.
    expect(occursOn(mondays, '2026-03-01', '2026-03-01')).toBe(false);
    expect(occursOn(mondays, '2026-03-01', '2026-03-02')).toBe(true);
  });

  it('deve ocorrer a cada duas semanas quando INTERVAL=2', () => {
    const biweekly = rule({ freq: 'WEEKLY', interval: 2, byDay: ['MO'] });
    // Semana de 03-02 (0), 03-09 (1), 03-16 (2).
    expect(occursOn(biweekly, '2026-03-02', '2026-03-02')).toBe(true);
    expect(occursOn(biweekly, '2026-03-02', '2026-03-09')).toBe(false);
    expect(occursOn(biweekly, '2026-03-02', '2026-03-16')).toBe(true);
  });

  it('deve reutilizar o weekday do dtstart quando BYDAY está vazio', () => {
    const tuesdays = rule({ freq: 'WEEKLY', byDay: [] });
    // 2026-03-10 é terça-feira.
    expect(occursOn(tuesdays, '2026-03-10', '2026-03-10')).toBe(true);
    expect(occursOn(tuesdays, '2026-03-10', '2026-03-17')).toBe(true);
    expect(occursOn(tuesdays, '2026-03-10', '2026-03-11')).toBe(false);
  });

  it('deve ocorrer nos múltiplos BYDAY quando informados', () => {
    const monWed = rule({ freq: 'WEEKLY', byDay: ['MO', 'WE'] });
    expect(occursOn(monWed, '2026-03-02', '2026-03-02')).toBe(true);
    expect(occursOn(monWed, '2026-03-02', '2026-03-04')).toBe(true);
    expect(occursOn(monWed, '2026-03-02', '2026-03-03')).toBe(false);
  });

  it('deve retornar false quando o dia é anterior ao dtstart', () => {
    const mondays = rule({ freq: 'WEEKLY', byDay: ['MO'] });
    expect(occursOn(mondays, '2026-03-02', '2026-03-01')).toBe(false);
  });
});
