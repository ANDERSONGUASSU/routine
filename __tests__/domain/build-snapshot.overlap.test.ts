import { buildSnapshot } from '../../src/domain/blocking/build-snapshot';
import { evaluate } from '../../src/domain/blocking/evaluate';
import { at, input, instance, NOW } from './support/policy-fixtures';

describe('build snapshot com sobreposicao', () => {
  it('deve separar segmentos quando ha sobreposicao de instancias', () => {
    const result = buildSnapshot(
      input({
        instances: [
          instance({ id: 'i1', start: at(20, 10), end: at(20, 13) }),
          instance({ id: 'i2', start: at(20, 11), end: at(20, 12) }),
        ],
      }),
    );
    expect(result.snapshot.segments.map(segment => segment.instanceId)).toEqual(
      ['i1', 'i2'],
    );
  });

  it('deve bloquear pela pendencia da instancia de menor inicio', () => {
    const result = buildSnapshot(
      input({
        instances: [
          instance({ id: 'later', start: at(20, 11), end: at(20, 13) }),
          instance({ id: 'earlier', start: at(20, 10), end: at(20, 13) }),
        ],
      }),
    );
    const decision = evaluate(NOW, 'com.instagram.android', result.snapshot);
    expect(decision.outcome).toBe('block');
    if (decision.outcome === 'block') {
      expect(decision.segment.instanceId).toBe('earlier');
    }
  });
});
