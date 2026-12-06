import { buildAction } from '../../src/features/notifications/lib/status-actions';
import type { NotificationStatus } from '../../src/features/notifications/notifications.types';

function makeStatus(
  permission: NotificationStatus['permission'],
): NotificationStatus {
  return { permission, alarm: 'enabled', battery: 'disabled' };
}

describe('buildAction', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve retornar ação Ajustes quando permissão está negada', () => {
    const handlers = {
      requestPermission: jest.fn(async () => true),
      openSettings: jest.fn(async () => true),
    };
    const action = buildAction(makeStatus('denied'), handlers);

    expect(action?.label).toBe('Ajustes');
    action?.onPress();
    expect(handlers.openSettings).toHaveBeenCalledTimes(1);
    expect(handlers.requestPermission).not.toHaveBeenCalled();
  });

  it('deve retornar ação Permitir quando permissão não foi decidida', () => {
    const handlers = {
      requestPermission: jest.fn(async () => true),
      openSettings: jest.fn(async () => true),
    };
    const action = buildAction(makeStatus('not-determined'), handlers);

    expect(action?.label).toBe('Permitir');
    action?.onPress();
    expect(handlers.requestPermission).toHaveBeenCalledTimes(1);
    expect(handlers.openSettings).not.toHaveBeenCalled();
  });

  it('deve retornar undefined quando permissão está concedida', () => {
    const handlers = {
      requestPermission: jest.fn(async () => true),
      openSettings: jest.fn(async () => true),
    };

    expect(buildAction(makeStatus('granted'), handlers)).toBeUndefined();
  });
});
