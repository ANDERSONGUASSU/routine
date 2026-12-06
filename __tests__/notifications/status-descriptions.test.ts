import {
  describeAlarm,
  describeBattery,
  describePermission,
} from '../../src/features/notifications/lib/status-descriptions';

describe('describePermission', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve descrever permissão concedida quando status é granted', () => {
    expect(describePermission('granted')).toEqual({
      title: 'Permissão de notificação',
      description: 'Permitida.',
      tone: 'ok',
    });
  });

  it('deve descrever permissão negada quando status é denied', () => {
    expect(describePermission('denied')).toEqual({
      title: 'Permissão de notificação',
      description: 'Negada pelo sistema. Abra os ajustes para permitir.',
      tone: 'alert',
    });
  });

  it('deve descrever permissão pendente quando status é not-determined', () => {
    expect(describePermission('not-determined')).toEqual({
      title: 'Permissão de notificação',
      description: 'Ainda não solicitada.',
      tone: 'neutral',
    });
  });
});

describe('describeAlarm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve descrever alarme ativo quando status é enabled', () => {
    expect(describeAlarm('enabled')).toEqual({
      title: 'Alarmes exatos',
      description: 'Ativos; lembretes disparam no horário.',
      tone: 'ok',
    });
  });

  it('deve descrever alarme desativado quando status é disabled', () => {
    expect(describeAlarm('disabled')).toEqual({
      title: 'Alarmes exatos',
      description: 'Desativados; o sistema pode atrasar lembretes.',
      tone: 'alert',
    });
  });

  it('deve descrever alarme não suportado quando status é unsupported', () => {
    expect(describeAlarm('unsupported')).toEqual({
      title: 'Alarmes exatos',
      description: 'Não suportados neste aparelho.',
      tone: 'neutral',
    });
  });
});

describe('describeBattery', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve descrever bateria otimizada quando status é enabled', () => {
    expect(describeBattery('enabled')).toEqual({
      title: 'Otimização de bateria',
      description: 'Ativa; o sistema pode atrasar lembretes.',
      tone: 'alert',
    });
  });

  it('deve descrever bateria sem restrição quando status é disabled', () => {
    expect(describeBattery('disabled')).toEqual({
      title: 'Otimização de bateria',
      description: 'Sem restrição de bateria.',
      tone: 'ok',
    });
  });

  it('deve descrever bateria desconhecida quando status é unknown', () => {
    expect(describeBattery('unknown')).toEqual({
      title: 'Otimização de bateria',
      description: 'Não foi possível verificar.',
      tone: 'neutral',
    });
  });
});
