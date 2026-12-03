import {
  completionRate,
  progressLabel,
} from '../../src/domain/stats/completion';

describe('completionRate', () => {
  it('deve retornar 1 quando não há tarefas obrigatórias', () => {
    expect(completionRate({ totalRequired: 0, pendingRequired: 0 })).toBe(1);
  });

  it('deve retornar 1 quando não há pendências', () => {
    expect(completionRate({ totalRequired: 4, pendingRequired: 0 })).toBe(1);
  });

  it('deve retornar a fração concluída quando parte está pendente', () => {
    expect(
      completionRate({ totalRequired: 4, pendingRequired: 1 }),
    ).toBeCloseTo(0.75);
  });

  it('deve clampar pendência acima do total em zero', () => {
    expect(completionRate({ totalRequired: 2, pendingRequired: 9 })).toBe(0);
  });

  it('deve clampar pendência negativa em um', () => {
    expect(completionRate({ totalRequired: 2, pendingRequired: -3 })).toBe(1);
  });

  it('deve retornar 1 quando o total é negativo', () => {
    expect(completionRate({ totalRequired: -5, pendingRequired: 2 })).toBe(1);
  });

  it('deve truncar total e pendência fracionários', () => {
    expect(
      completionRate({ totalRequired: 3.9, pendingRequired: 1.9 }),
    ).toBeCloseTo(2 / 3);
  });
});

describe('progressLabel', () => {
  it('deve formatar os extremos quando a taxa é 0 ou 1', () => {
    expect(progressLabel(0)).toBe('0%');
    expect(progressLabel(1)).toBe('100%');
  });

  it('deve arredondar a taxa quando é fracionária', () => {
    expect(progressLabel(0.5)).toBe('50%');
    expect(progressLabel(2 / 3)).toBe('67%');
    expect(progressLabel(0.004)).toBe('0%');
  });

  it('deve clampar a taxa quando sai do intervalo 0..1', () => {
    expect(progressLabel(1.4)).toBe('100%');
    expect(progressLabel(-0.2)).toBe('0%');
  });
});
