import {
  addLocalDays,
  compareLocalDates,
  eachLocalDate,
  toLocalDate,
} from '../../src/core/dates';

const day = (
  year: number,
  month: number,
  dayOfMonth: number,
  hour = 12,
): number => new Date(year, month - 1, dayOfMonth, hour, 0, 0, 0).getTime();

describe('toLocalDate', () => {
  it('deve retornar a data local do dia quando o horário é meio-dia', () => {
    expect(toLocalDate(day(2026, 3, 10))).toBe('2026-03-10');
  });

  it('deve manter o mesmo dia quando o horário é o último minuto', () => {
    expect(toLocalDate(day(2026, 3, 10, 23))).toBe('2026-03-10');
  });

  it('deve manter o mesmo dia quando o horário é meia-noite', () => {
    expect(toLocalDate(day(2026, 1, 1, 0))).toBe('2026-01-01');
  });
});

describe('addLocalDays', () => {
  it('deve avançar um dia quando não cruza o mês', () => {
    expect(addLocalDays('2026-03-10', 1)).toBe('2026-03-11');
  });

  it('deve avançar para o mês seguinte quando o mês termina', () => {
    expect(addLocalDays('2026-03-31', 1)).toBe('2026-04-01');
  });

  it('deve voltar para o ano anterior quando o ano começa', () => {
    expect(addLocalDays('2026-01-01', -1)).toBe('2025-12-31');
  });

  it('deve avançar para o ano seguinte quando o ano termina', () => {
    expect(addLocalDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('deve manter a data quando os dias são zero', () => {
    expect(addLocalDays('2026-03-10', 0)).toBe('2026-03-10');
  });
});

describe('compareLocalDates', () => {
  it('deve retornar 0 quando as datas são iguais', () => {
    expect(compareLocalDates('2026-03-10', '2026-03-10')).toBe(0);
  });

  it('deve retornar -1 quando a primeira data é anterior', () => {
    expect(compareLocalDates('2026-03-09', '2026-03-10')).toBe(-1);
  });

  it('deve retornar 1 quando a primeira data é posterior', () => {
    expect(compareLocalDates('2026-03-11', '2026-03-10')).toBe(1);
  });
});

describe('eachLocalDate', () => {
  it('deve retornar a própria data quando from e to são iguais', () => {
    expect(eachLocalDate('2026-03-10', '2026-03-10')).toEqual(['2026-03-10']);
  });

  it('deve listar todos os dias do intervalo inclusive', () => {
    expect(eachLocalDate('2026-03-09', '2026-03-11')).toEqual([
      '2026-03-09',
      '2026-03-10',
      '2026-03-11',
    ]);
  });

  it('deve atravessar a virada de mês', () => {
    expect(eachLocalDate('2026-02-27', '2026-03-02')).toEqual([
      '2026-02-27',
      '2026-02-28',
      '2026-03-01',
      '2026-03-02',
    ]);
  });

  it('deve atravessar a virada de ano', () => {
    expect(eachLocalDate('2025-12-31', '2026-01-01')).toEqual([
      '2025-12-31',
      '2026-01-01',
    ]);
  });

  it('deve retornar vazio quando from é posterior a to', () => {
    expect(eachLocalDate('2026-03-11', '2026-03-10')).toEqual([]);
  });
});
