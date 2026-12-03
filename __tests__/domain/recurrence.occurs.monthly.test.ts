import { occursOn } from '../../src/domain/recurrence/rrule';
import { rule } from './support/recurrence-fixtures';

describe('occursOn — MONTHLY', () => {
  it('deve retornar false quando o mês não tem o dia 31', () => {
    const day31 = rule({ freq: 'MONTHLY', byMonthDay: [] });
    // 2026-02 tem 28 dias; não existe 31 de fevereiro.
    expect(occursOn(day31, '2026-01-31', '2026-02-28')).toBe(false);
    expect(occursOn(day31, '2026-01-31', '2026-03-31')).toBe(true);
  });

  it('deve ocorrer a cada dois meses quando INTERVAL=2', () => {
    const bimonthly = rule({ freq: 'MONTHLY', interval: 2 });
    expect(occursOn(bimonthly, '2026-01-15', '2026-02-15')).toBe(false);
    expect(occursOn(bimonthly, '2026-01-15', '2026-03-15')).toBe(true);
  });

  it('deve usar BYMONTHDAY explícito quando informado', () => {
    const onTenth = rule({ freq: 'MONTHLY', byMonthDay: [10] });
    expect(occursOn(onTenth, '2026-01-01', '2026-01-10')).toBe(true);
    expect(occursOn(onTenth, '2026-01-01', '2026-01-11')).toBe(false);
  });

  it('deve retornar false quando o dia é anterior ao dtstart', () => {
    const monthly = rule({ freq: 'MONTHLY' });
    expect(occursOn(monthly, '2026-01-15', '2025-12-15')).toBe(false);
  });
});
