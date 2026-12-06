import {
  AndroidNotificationSetting,
  AuthorizationStatus,
} from 'react-native-notify-kit';
import {
  mapAlarmSetting,
  mapAuthorizationStatus,
  mapBatteryOptimization,
} from '../../src/features/notifications/lib/status';

describe('mapAuthorizationStatus', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve mapear AUTHORIZED para granted quando autorizado', () => {
    expect(mapAuthorizationStatus(AuthorizationStatus.AUTHORIZED)).toBe(
      'granted',
    );
  });

  it('deve mapear PROVISIONAL para granted quando provisório', () => {
    expect(mapAuthorizationStatus(AuthorizationStatus.PROVISIONAL)).toBe(
      'granted',
    );
  });

  it('deve mapear DENIED para denied quando negado', () => {
    expect(mapAuthorizationStatus(AuthorizationStatus.DENIED)).toBe('denied');
  });

  it('deve mapear NOT_DETERMINED para not-determined quando não decidido', () => {
    expect(mapAuthorizationStatus(AuthorizationStatus.NOT_DETERMINED)).toBe(
      'not-determined',
    );
  });
});

describe('mapAlarmSetting', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve mapear ENABLED para enabled quando alarme ativo', () => {
    expect(mapAlarmSetting(AndroidNotificationSetting.ENABLED)).toBe('enabled');
  });

  it('deve mapear DISABLED para disabled quando alarme desativado', () => {
    expect(mapAlarmSetting(AndroidNotificationSetting.DISABLED)).toBe(
      'disabled',
    );
  });

  it('deve mapear NOT_SUPPORTED para unsupported quando não suportado', () => {
    expect(mapAlarmSetting(AndroidNotificationSetting.NOT_SUPPORTED)).toBe(
      'unsupported',
    );
  });
});

describe('mapBatteryOptimization', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve mapear null para unknown quando consulta falha', () => {
    expect(mapBatteryOptimization(null)).toBe('unknown');
  });

  it('deve mapear true para enabled quando otimização está ativa', () => {
    expect(mapBatteryOptimization(true)).toBe('enabled');
  });

  it('deve mapear false para disabled quando otimização está desligada', () => {
    expect(mapBatteryOptimization(false)).toBe('disabled');
  });
});
