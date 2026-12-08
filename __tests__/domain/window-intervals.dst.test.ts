/**
 * @jest-environment ./__tests__/support/dst-environment.js
 */
import { expandWindow } from '../../src/domain/blocking/window-intervals';

const sundayBit = 6;

describe('window intervals em DST', () => {
  it('deve encurtar quando a primavera adianta o relogio', () => {
    const start = new Date(2026, 2, 8, 0, 0).getTime();
    const end = new Date(2026, 2, 8, 6, 0).getTime();
    const [interval] = expandWindow(
      { days: 1 << sundayBit, startMin: 60, endMin: 240 },
      start,
      end,
    );
    expect(interval).toBeDefined();
    expect((interval!.end - interval!.start) / 3_600_000).toBe(2);
  });

  it('deve alongar quando o outono atrasa o relogio', () => {
    const start = new Date(2026, 10, 1, 0, 0).getTime();
    const end = new Date(2026, 10, 1, 6, 0).getTime();
    const [interval] = expandWindow(
      { days: 1 << sundayBit, startMin: 60, endMin: 180 },
      start,
      end,
    );
    expect(interval).toBeDefined();
    expect((interval!.end - interval!.start) / 3_600_000).toBe(3);
  });
});
