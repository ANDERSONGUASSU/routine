import { occursOn } from '../../src/domain/recurrence/rrule';
import { rule } from './support/recurrence-fixtures';

const DTSTART = '2026-03-10'; // terça-feira

describe('occursOn — DAILY', () => {
  it('deve ocorrer todos os dias quando INTERVAL=1', () => {
    const daily = rule({ freq: 'DAILY', interval: 1 });
    expect(occursOn(daily, DTSTART, '2026-03-10')).toBe(true);
    expect(occursOn(daily, DTSTART, '2026-03-11')).toBe(true);
    expect(occursOn(daily, DTSTART, '2026-03-25')).toBe(true);
  });

  it('deve ocorrer a cada dois dias quando INTERVAL=2', () => {
    const everyTwo = rule({ freq: 'DAILY', interval: 2 });
    expect(occursOn(everyTwo, DTSTART, '2026-03-10')).toBe(true);
    expect(occursOn(everyTwo, DTSTART, '2026-03-11')).toBe(false);
    expect(occursOn(everyTwo, DTSTART, '2026-03-12')).toBe(true);
  });

  it('deve retornar false quando o dia é anterior ao dtstart', () => {
    const daily = rule({ freq: 'DAILY' });
    expect(occursOn(daily, DTSTART, '2026-03-09')).toBe(false);
  });

  it('deve filtrar por BYDAY quando informado', () => {
    const monWed = rule({ freq: 'DAILY', byDay: ['MO', 'WE'] });
    // 2026-03-09 é segunda, 2026-03-11 é quarta.
    expect(occursOn(monWed, '2026-03-09', '2026-03-09')).toBe(true);
    expect(occursOn(monWed, '2026-03-09', '2026-03-10')).toBe(false);
    expect(occursOn(monWed, '2026-03-09', '2026-03-11')).toBe(true);
  });

  it('deve filtrar por BYMONTHDAY quando informado', () => {
    const onTenth = rule({ freq: 'DAILY', byMonthDay: [10, 20] });
    expect(occursOn(onTenth, '2026-03-01', '2026-03-10')).toBe(true);
    expect(occursOn(onTenth, '2026-03-01', '2026-03-11')).toBe(false);
    expect(occursOn(onTenth, '2026-03-01', '2026-03-20')).toBe(true);
  });
});
