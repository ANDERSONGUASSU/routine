import { occursOn, parseRrule } from '../../src/domain/recurrence/rrule';
import { rule } from './support/recurrence-fixtures';

function parsed(text: string) {
  const result = parseRrule(text);
  if (!result.ok) throw new Error(result.error);
  return result.value;
}

describe('occursOn — UNTIL', () => {
  it('deve ocorrer no próprio dia do UNTIL quando day == until', () => {
    const daily = rule({ freq: 'DAILY', until: '2026-03-10' });
    expect(occursOn(daily, '2026-03-01', '2026-03-10')).toBe(true);
  });

  it('deve retornar false depois do UNTIL quando day > until', () => {
    const daily = rule({ freq: 'DAILY', until: '2026-03-10' });
    expect(occursOn(daily, '2026-03-01', '2026-03-11')).toBe(false);
  });

  it('deve respeitar o UNTIL convertido de YYYYMMDD quando informado', () => {
    const daily = parsed('FREQ=DAILY;UNTIL=20260310');
    expect(occursOn(daily, '2026-03-01', '2026-03-10')).toBe(true);
    expect(occursOn(daily, '2026-03-01', '2026-03-11')).toBe(false);
  });
});

describe('occursOn — COUNT', () => {
  it('deve apenas parsear COUNT sem limitar occursOn (aplicação fica para a Fase 2-B)', () => {
    const daily = parsed('FREQ=DAILY;COUNT=1');
    expect(daily.count).toBe(1);
    // Ainda ocorre além da primeira ocorrência: sem histórico de ocorrências,
    // o limite de COUNT é responsabilidade da Fase 2-B, não do predicado.
    expect(occursOn(daily, '2026-03-10', '2026-03-11')).toBe(true);
    expect(occursOn(daily, '2026-03-10', '2026-03-15')).toBe(true);
  });
});
