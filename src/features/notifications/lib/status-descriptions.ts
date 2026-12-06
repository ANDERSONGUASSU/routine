import type {
  AlarmPermissionStatus,
  BatteryOptimizationStatus,
  NotificationPermissionStatus,
  NotificationTone,
} from '../notifications.types';

export interface StatusDescription {
  readonly title: string;
  readonly description: string;
  readonly tone: NotificationTone;
}

const PERMISSION_TITLE = 'Permissão de notificação';
const ALARM_TITLE = 'Alarmes exatos';
const BATTERY_TITLE = 'Otimização de bateria';

export function describePermission(
  status: NotificationPermissionStatus,
): StatusDescription {
  switch (status) {
    case 'granted':
      return {
        title: PERMISSION_TITLE,
        description: 'Permitida.',
        tone: 'ok',
      };
    case 'denied':
      return {
        title: PERMISSION_TITLE,
        description: 'Negada pelo sistema. Abra os ajustes para permitir.',
        tone: 'alert',
      };
    case 'not-determined':
      return {
        title: PERMISSION_TITLE,
        description: 'Ainda não solicitada.',
        tone: 'neutral',
      };
  }
}

export function describeAlarm(
  status: AlarmPermissionStatus,
): StatusDescription {
  switch (status) {
    case 'enabled':
      return {
        title: ALARM_TITLE,
        description: 'Ativos; lembretes disparam no horário.',
        tone: 'ok',
      };
    case 'disabled':
      return {
        title: ALARM_TITLE,
        description: 'Desativados; o sistema pode atrasar lembretes.',
        tone: 'alert',
      };
    case 'unsupported':
      return {
        title: ALARM_TITLE,
        description: 'Não suportados neste aparelho.',
        tone: 'neutral',
      };
  }
}

export function describeBattery(
  status: BatteryOptimizationStatus,
): StatusDescription {
  switch (status) {
    case 'enabled':
      return {
        title: BATTERY_TITLE,
        description: 'Ativa; o sistema pode atrasar lembretes.',
        tone: 'alert',
      };
    case 'disabled':
      return {
        title: BATTERY_TITLE,
        description: 'Sem restrição de bateria.',
        tone: 'ok',
      };
    case 'unknown':
      return {
        title: BATTERY_TITLE,
        description: 'Não foi possível verificar.',
        tone: 'neutral',
      };
  }
}
