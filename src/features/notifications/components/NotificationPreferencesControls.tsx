import { View } from 'react-native';
import type { DataLayer } from '../../../data/data-layer';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';
import { useNotificationPreferences } from '../hooks/useNotificationPreferences';
import { DefaultOffsetsControl } from './DefaultOffsetsControl';
import { NotificationPreferenceSwitch } from './NotificationPreferenceSwitch';

const ITEMS = [
  ['enabled', 'Notificações', 'Ativar ou pausar todos os avisos.'],
  [
    'taskRemindersEnabled',
    'Lembretes de tarefas',
    'Avisos antes do horário da tarefa.',
  ],
  ['routineStartEnabled', 'Início da rotina', 'Aviso quando a rotina começar.'],
  ['routineEndEnabled', 'Fim da rotina', 'Aviso quando a rotina terminar.'],
  [
    'routineCompletedEnabled',
    'Rotina concluída',
    'Aviso ao concluir todas as tarefas obrigatórias.',
  ],
] as const;

interface Props {
  layer: DataLayer | null;
}

export function NotificationPreferencesControls({ layer }: Props) {
  const theme = useAppTheme();
  const api = useNotificationPreferences(layer);
  if (api.loading)
    return (
      <AppText variant="caption" muted>
        Carregando preferências…
      </AppText>
    );
  if (!api.preferences) {
    return (
      <AppText variant="caption" color={theme.colors.warning}>
        {api.error ?? 'Preferências indisponíveis.'}
      </AppText>
    );
  }
  const preferences = api.preferences;
  return (
    <View style={{ gap: theme.spacing.md }}>
      {ITEMS.map(([key, label, description]) => (
        <NotificationPreferenceSwitch
          key={key}
          label={label}
          description={description}
          value={preferences[key]}
          disabled={key !== 'enabled' && !preferences.enabled}
          onChange={value => void api.update(key, value)}
        />
      ))}
      <DefaultOffsetsControl
        value={preferences.defaultOffsets}
        disabled={!preferences.enabled || !preferences.taskRemindersEnabled}
        onChange={value => void api.updateDefaultOffsets(value)}
      />
      {api.error ? (
        <AppText variant="caption" color={theme.colors.warning}>
          {api.error}
        </AppText>
      ) : null}
    </View>
  );
}
