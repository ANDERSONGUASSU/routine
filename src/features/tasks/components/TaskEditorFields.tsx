import { Switch, View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';
import type { TaskFormState } from '../tasks.types';
import { TaskCarryChips } from './TaskCarryChips';
import { TaskPriorityChips } from './TaskPriorityChips';
import { TaskTextField } from './TaskTextField';

interface Props {
  state: TaskFormState;
  onChange: (patch: Partial<TaskFormState>) => void;
}

export function TaskEditorFields({ state, onChange }: Props) {
  const theme = useAppTheme();
  return (
    <View style={{ gap: theme.spacing.md }}>
      <TaskTextField
        label="Título"
        value={state.title}
        onChange={title => onChange({ title })}
        accessibilityLabel="Título da tarefa"
        placeholder="Ex.: Estudar 30 min"
        maxLength={120}
      />
      <TaskTextField
        label="Descrição"
        value={state.description}
        onChange={description => onChange({ description })}
        accessibilityLabel="Descrição da tarefa"
        placeholder="Opcional"
        multiline
        maxLength={500}
      />
      <TaskPriorityChips
        value={state.priority}
        onChange={priority => onChange({ priority })}
      />
      <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
        <View style={{ flex: 1 }}>
          <TaskTextField
            label="Duração (min)"
            value={state.estimated}
            onChange={estimated => onChange({ estimated })}
            accessibilityLabel="Duração estimada em minutos"
            placeholder="30"
            keyboardType="number-pad"
            maxLength={4}
          />
        </View>
        <View style={{ flex: 1 }}>
          <TaskTextField
            label="Horário"
            value={state.dueTime}
            onChange={dueTime => onChange({ dueTime })}
            accessibilityLabel="Horário específico da tarefa"
            placeholder="HH:mm"
            maxLength={5}
          />
        </View>
      </View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: 44,
          gap: theme.spacing.sm,
        }}
      >
        <View style={{ flex: 1 }}>
          <AppText weight="600">Obrigatória</AppText>
          <AppText variant="caption" muted>
            Precisa ser feita para liberar a rotina.
          </AppText>
        </View>
        <Switch
          value={state.isRequired}
          onValueChange={isRequired => onChange({ isRequired })}
          accessibilityLabel="Tarefa obrigatória"
          accessibilityRole="switch"
        />
      </View>
      <TaskCarryChips
        value={state.carryOver}
        recurrence={state.recurrence}
        onChange={carryOver => onChange({ carryOver })}
      />
      <TaskTextField
        label="Subtarefas (uma por linha)"
        value={state.subtasks}
        onChange={subtasks => onChange({ subtasks })}
        accessibilityLabel="Subtarefas"
        placeholder={'Ex.: Revisar conteúdo\nEnviar resposta'}
        multiline
        maxLength={2000}
      />
    </View>
  );
}
