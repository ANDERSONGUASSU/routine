import {
  notificationScheduler,
  ROUTINE_CHANNEL_ID,
  TASK_CHANNEL_ID,
} from '../../src/features/notifications/lib/notify-kit';

type NotifeeMock = {
  getChannels: jest.Mock;
  createChannels: jest.Mock;
  getNotificationSettings: jest.Mock;
  requestPermission: jest.Mock;
  openNotificationSettings: jest.Mock;
  isBatteryOptimizationEnabled: jest.Mock;
  displayNotification: jest.Mock;
};

function mock(): NotifeeMock {
  return jest.requireMock('react-native-notify-kit').default as NotifeeMock;
}

describe('notificationScheduler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const n = mock();
    n.getChannels.mockResolvedValue([]);
    n.createChannels.mockResolvedValue(undefined);
    n.getNotificationSettings.mockResolvedValue({
      authorizationStatus: 1,
      android: { alarm: 1 },
    });
    n.requestPermission.mockResolvedValue({
      authorizationStatus: 1,
      android: { alarm: 1 },
    });
    n.openNotificationSettings.mockResolvedValue(undefined);
    n.isBatteryOptimizationEnabled.mockResolvedValue(false);
    n.displayNotification.mockResolvedValue(undefined);
  });

  it('deve criar só canal ausente quando um canal já existe', async () => {
    mock().getChannels.mockResolvedValue([{ id: TASK_CHANNEL_ID }]);
    await notificationScheduler.ensureChannels();
    expect(mock().createChannels).toHaveBeenCalledWith([
      expect.objectContaining({ id: ROUTINE_CHANNEL_ID }),
    ]);
  });

  it('deve não criar canais quando ambos já existem', async () => {
    mock().getChannels.mockResolvedValue([
      { id: TASK_CHANNEL_ID },
      { id: ROUTINE_CHANNEL_ID },
    ]);
    await notificationScheduler.ensureChannels();
    expect(mock().createChannels).not.toHaveBeenCalled();
  });

  it('deve mapear status quando consulta sucede', async () => {
    const status = await notificationScheduler.getStatus();
    expect(status).toEqual({
      permission: 'granted',
      alarm: 'enabled',
      battery: 'disabled',
    });
  });

  it('deve mapear bateria como unknown quando consulta falha', async () => {
    mock().isBatteryOptimizationEnabled.mockRejectedValue(new Error('fail'));
    const status = await notificationScheduler.getStatus();
    expect(status.battery).toBe('unknown');
  });

  it('deve enviar teste no canal de rotina quando executado', async () => {
    await notificationScheduler.sendTest();
    expect(mock().createChannels).toHaveBeenCalled();
    expect(mock().displayNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        android: expect.objectContaining({
          channelId: ROUTINE_CHANNEL_ID,
          smallIcon: 'ic_notification',
        }),
      }),
    );
  });

  it('deve abrir ajustes quando openSettings é chamado', async () => {
    await notificationScheduler.openSettings();
    expect(mock().openNotificationSettings).toHaveBeenCalledTimes(1);
  });

  it('deve mapear retorno quando permissão é solicitada', async () => {
    mock().requestPermission.mockResolvedValue({
      authorizationStatus: 0,
      android: { alarm: 1 },
    });
    await expect(notificationScheduler.requestPermission()).resolves.toBe(
      'denied',
    );
  });
});
