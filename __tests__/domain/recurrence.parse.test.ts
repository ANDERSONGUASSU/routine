import { parseRrule } from '../../src/domain/recurrence/rrule';

function parse(text: string) {
  const result = parseRrule(text);
  if (!result.ok) {
    throw new Error(`esperava ok, recebeu err: ${result.error}`);
  }
  return result.value;
}

describe('parseRrule — válidos', () => {
  it('deve preencher defaults quando só FREQ=DAILY é informado', () => {
    expect(parse('FREQ=DAILY')).toEqual({
      freq: 'DAILY',
      interval: 1,
      byDay: [],
      byMonthDay: [],
      count: null,
      until: null,
    });
  });

  it('deve aceitar o prefixo RRULE: quando presente', () => {
    expect(parse('RRULE:FREQ=DAILY')).toEqual(parse('FREQ=DAILY'));
  });

  it('deve parsear INTERVAL quando informado', () => {
    expect(parse('FREQ=DAILY;INTERVAL=3').interval).toBe(3);
  });

  it('deve normalizar BYDAY em maiúsculas quando informado em minúsculas', () => {
    expect(parse('FREQ=WEEKLY;BYDAY=mo,we').byDay).toEqual(['MO', 'WE']);
  });

  it('deve parsear BYMONTHDAY quando informado', () => {
    expect(parse('FREQ=MONTHLY;BYMONTHDAY=10').byMonthDay).toEqual([10]);
  });

  it('deve parsear COUNT quando informado', () => {
    expect(parse('FREQ=DAILY;COUNT=5').count).toBe(5);
  });

  it('deve parsear UNTIL no formato YYYY-MM-DD quando informado', () => {
    expect(parse('FREQ=DAILY;UNTIL=2026-03-31').until).toBe('2026-03-31');
  });

  it('deve converter UNTIL no formato YYYYMMDD quando informado', () => {
    expect(parse('FREQ=DAILY;UNTIL=20260331').until).toBe('2026-03-31');
  });

  it('deve combinar FREQ, INTERVAL e BYMONTHDAY quando todos são informados', () => {
    expect(parse('FREQ=MONTHLY;INTERVAL=2;BYMONTHDAY=15')).toMatchObject({
      freq: 'MONTHLY',
      interval: 2,
      byMonthDay: [15],
    });
  });
});
