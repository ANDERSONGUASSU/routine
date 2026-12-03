import { parseRrule } from '../../src/domain/recurrence/rrule';

const invalid: Array<[string, string]> = [
  ['INTERVAL=2', 'sem FREQ'],
  ['FREQ=YEARLY', 'FREQ desconhecida'],
  ['FREQ=DAILY;INTERVAL=0', 'INTERVAL zero'],
  ['FREQ=DAILY;INTERVAL=-1', 'INTERVAL negativo'],
  ['FREQ=DAILY;INTERVAL=abc', 'INTERVAL não numérico'],
  ['FREQ=WEEKLY;BYDAY=XX', 'BYDAY inválido'],
  ['FREQ=MONTHLY;BYMONTHDAY=0', 'BYMONTHDAY zero'],
  ['FREQ=MONTHLY;BYMONTHDAY=32', 'BYMONTHDAY acima de 31'],
  ['FREQ=DAILY;UNTIL=amanha', 'UNTIL inválido'],
  ['FREQ=DAILY;COUNT=0', 'COUNT zero'],
  ['FREQ=DAILY;COUNT=-1', 'COUNT negativo'],
];

describe('parseRrule — inválidos', () => {
  it.each(invalid)('deve retornar err quando %s (%s)', text => {
    expect(parseRrule(text).ok).toBe(false);
  });

  it('deve citar FREQ na mensagem quando FREQ está ausente', () => {
    const result = parseRrule('INTERVAL=2');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('FREQ');
    }
  });
});
