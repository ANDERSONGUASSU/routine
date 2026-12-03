import {
  everyDay,
  everyNDays,
  monthly,
  weekdays,
  weekends,
  weekly,
} from '../../src/domain/recurrence/presets';

describe('presets de recorrência', () => {
  it('deve gerar FREQ=DAILY quando everyDay', () => {
    expect(everyDay()).toBe('FREQ=DAILY');
  });

  it('deve gerar FREQ=DAILY;INTERVAL=3 quando everyNDays(3)', () => {
    expect(everyNDays(3)).toBe('FREQ=DAILY;INTERVAL=3');
  });

  it('deve gerar dias úteis quando weekdays', () => {
    expect(weekdays()).toBe('FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR');
  });

  it('deve gerar fim de semana quando weekends', () => {
    expect(weekends()).toBe('FREQ=WEEKLY;BYDAY=SA,SU');
  });

  it('deve gerar BYDAY na ordem informada quando weekly', () => {
    expect(weekly(['WE', 'MO'])).toBe('FREQ=WEEKLY;BYDAY=WE,MO');
  });

  it('deve gerar FREQ=MONTHLY;BYMONTHDAY=10 quando monthly(10)', () => {
    expect(monthly(10)).toBe('FREQ=MONTHLY;BYMONTHDAY=10');
  });
});
