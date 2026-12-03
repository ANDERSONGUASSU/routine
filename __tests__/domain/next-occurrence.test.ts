import { nextDueDate } from '../../src/domain/recurrence/next-occurrence';
import { rule } from './support/recurrence-fixtures';

describe('nextDueDate', () => {
  it('deve retornar o dia seguinte quando diária e after é 2026-03-10', () => {
    expect(nextDueDate(rule(), '2026-03-01', '2026-03-10')).toBe('2026-03-11');
  });

  it('deve retornar dtstart quando after é anterior ao dtstart', () => {
    expect(nextDueDate(rule(), '2026-03-10', '2026-03-05')).toBe('2026-03-10');
  });

  it('deve retornar o próximo dia quando after é igual ao dia devido', () => {
    expect(nextDueDate(rule(), '2026-03-10', '2026-03-10')).toBe('2026-03-11');
  });

  it('deve avançar 3 dias quando intervalo é 3', () => {
    const r = rule({ freq: 'DAILY', interval: 3 });
    expect(nextDueDate(r, '2026-03-10', '2026-03-10')).toBe('2026-03-13');
  });

  it('deve retornar sexta quando semanal MO,FR a partir de quarta', () => {
    const r = rule({ freq: 'WEEKLY', byDay: ['MO', 'FR'] });
    expect(nextDueDate(r, '2026-03-02', '2026-03-04')).toBe('2026-03-06');
  });

  it('deve retornar segunda quando semanal MO,FR depois de sexta', () => {
    const r = rule({ freq: 'WEEKLY', byDay: ['MO', 'FR'] });
    expect(nextDueDate(r, '2026-03-02', '2026-03-06')).toBe('2026-03-09');
  });

  it('deve pular fevereiro quando mensal BYMONTHDAY=31', () => {
    const r = rule({ freq: 'MONTHLY', byMonthDay: [31] });
    expect(nextDueDate(r, '2026-01-31', '2026-02-01')).toBe('2026-03-31');
  });

  it('deve retornar null quando after está no UNTIL de diária', () => {
    const r = rule({ freq: 'DAILY', until: '2026-03-12' });
    expect(nextDueDate(r, '2026-03-01', '2026-03-12')).toBeNull();
  });

  it('deve retornar null quando nenhuma ocorrência cai na janela de segurança', () => {
    // Intervalo 7 a partir de segunda nunca alinha com BYDAY=TU.
    const r = rule({ freq: 'DAILY', interval: 7, byDay: ['TU'] });
    expect(nextDueDate(r, '2026-03-02', '2026-03-02')).toBeNull();
  });
});
