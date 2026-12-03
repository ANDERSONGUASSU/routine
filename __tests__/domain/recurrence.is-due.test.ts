import { isDue } from '../../src/data/routines/materialize-builders';
import { makeTask } from './support/recurrence-fixtures';

describe('isDue', () => {
  it('deve considerar due somente no dtstart quando a tarefa é one-off (rrule null)', () => {
    const task = makeTask({ rrule: null, dtstart: '2026-03-10' });
    expect(isDue(task, '2026-03-10')).toBe(true);
    expect(isDue(task, '2026-03-11')).toBe(false);
  });

  it('deve retornar false quando a RRULE é inválida, mesmo no dtstart', () => {
    const task = makeTask({ rrule: 'FREQ=NOPE', dtstart: '2026-03-10' });
    expect(isDue(task, '2026-03-10')).toBe(false);
  });

  it('deve casar no dia certo quando a tarefa é semanal', () => {
    // 2026-03-02 é segunda-feira.
    const task = makeTask({
      rrule: 'FREQ=WEEKLY;BYDAY=MO',
      dtstart: '2026-03-02',
    });
    expect(isDue(task, '2026-03-02')).toBe(true);
    expect(isDue(task, '2026-03-09')).toBe(true);
  });

  it('deve retornar false no dia errado quando a tarefa é semanal', () => {
    const task = makeTask({
      rrule: 'FREQ=WEEKLY;BYDAY=MO',
      dtstart: '2026-03-02',
    });
    expect(isDue(task, '2026-03-03')).toBe(false);
  });
});
