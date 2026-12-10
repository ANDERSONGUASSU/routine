import type { PermissionStatus } from '../../native/routine.types';

export type PermissionKey = keyof PermissionStatus | 'autostart';

export type PermissionItem = {
  key: PermissionKey;
  title: string;
  description: string;
  actionLabel: string;
  kind: 'status' | 'manual';
};

export const PERMISSION_ITEMS: PermissionItem[] = [
  {
    key: 'accessibilityEnabled',
    title: 'Acessibilidade',
    description:
      'Permite detectar o app em primeiro plano e mostrar o bloqueio.',
    actionLabel: 'Abrir',
    kind: 'status',
  },
  {
    key: 'usageAccessGranted',
    title: 'Acesso de uso',
    description: 'Ajuda a confirmar qual app está aberto.',
    actionLabel: 'Abrir',
    kind: 'status',
  },
  {
    key: 'notificationsEnabled',
    title: 'Notificações',
    description: 'Usado para lembretes e alertas de saúde do bloqueio.',
    actionLabel: 'Abrir',
    kind: 'status',
  },
  {
    key: 'exactAlarmEnabled',
    title: 'Alarmes exatos',
    description: 'Garante horários precisos nas rotinas e lembretes.',
    actionLabel: 'Abrir',
    kind: 'status',
  },
  {
    key: 'batteryOptimizationIgnored',
    title: 'Bateria sem restrições',
    description: 'Evita que o MIUI feche o bloqueio em segundo plano.',
    actionLabel: 'Abrir',
    kind: 'status',
  },
  {
    key: 'autostart',
    title: 'Início automático (MIUI)',
    description:
      'No Xiaomi/MIUI, permita iniciar automaticamente após reinício.',
    actionLabel: 'Abrir MIUI',
    kind: 'manual',
  },
];

export function isPermissionOk(
  key: PermissionKey,
  status: PermissionStatus | null,
): boolean | null {
  if (key === 'autostart') return null;
  if (!status) return null;
  return status[key];
}
