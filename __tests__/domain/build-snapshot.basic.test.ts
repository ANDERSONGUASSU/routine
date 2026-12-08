import { buildSnapshot } from '../../src/domain/blocking/build-snapshot';
import { app, at, input, instance, NOW } from './support/policy-fixtures';

describe('build snapshot', () => {
  it('deve gerar segmento com pacotes quando app cobre a instancia', () => {
    const result = buildSnapshot(input());
    expect(result.snapshot.segments).toHaveLength(1);
    expect(result.snapshot.segments[0]).toMatchObject({
      instanceId: 'i1',
      packages: ['com.instagram.android'],
    });
  });

  it('deve ignorar rotina sem tarefa obrigatoria', () => {
    const result = buildSnapshot(
      input({ instances: [instance({ requiredTotal: 0 })] }),
    );
    expect(result.snapshot.segments).toHaveLength(0);
  });

  it('deve ignorar app desabilitado e excecao', () => {
    const disabled = buildSnapshot(input({ apps: [app({ enabled: false })] }));
    expect(disabled.snapshot.segments).toHaveLength(0);
    const exception = buildSnapshot(
      input({ allowlist: ['com.instagram.android'] }),
    );
    expect(exception.snapshot.segments).toHaveLength(0);
  });

  it('deve ignorar instancia fora do horizonte', () => {
    const result = buildSnapshot(
      input({
        instances: [
          instance({
            start: NOW + 40 * 60 * 60 * 1000,
            end: NOW + 41 * 60 * 60 * 1000,
          }),
        ],
      }),
    );
    expect(result.snapshot.segments).toHaveLength(0);
  });

  it('deve ser deterministico quando a ordem de entrada muda', () => {
    const second = app({ packageName: 'com.google.android.youtube' });
    const a = buildSnapshot(input({ apps: [app(), second] }));
    const b = buildSnapshot(input({ apps: [second, app()] }));
    expect(JSON.stringify(a.snapshot)).toBe(JSON.stringify(b.snapshot));
  });

  it('deve usar o inicio da instancia nos segmentos', () => {
    const result = buildSnapshot(input());
    expect(result.snapshot.segments[0]).toMatchObject({
      start: at(20, 10),
      end: at(20, 13),
    });
  });
});
