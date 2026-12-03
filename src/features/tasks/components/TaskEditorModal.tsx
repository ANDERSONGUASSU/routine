import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../../ui/components/AppText';
import { Card } from '../../../ui/components/Card';
import { useAppTheme } from '../../../ui/theme';
import { useTaskEditor } from '../hooks/useTaskEditor';
import type { TaskEditorProps } from '../tasks.types';
import { TaskEditorFields } from './TaskEditorFields';
import { TaskFooter } from './TaskFooter';
import { TaskRecurrenceChips } from './TaskRecurrenceChips';

export function TaskEditorModal(props: TaskEditorProps) {
  return (
    <Modal
      visible={props.visible}
      transparent
      animationType="slide"
      onRequestClose={props.onClose}
    >
      {props.visible ? <TaskEditorBody {...props} /> : null}
    </Modal>
  );
}

function TaskEditorBody({
  routine,
  task,
  layer,
  onClose,
  onSaved,
}: TaskEditorProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const form = useTaskEditor(routine, task, layer, onSaved);
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: theme.colors.overlay,
      }}
    >
      <Card
        style={{
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
          maxHeight: '92%',
          paddingBottom: Math.max(insets.bottom, theme.spacing.lg),
          gap: theme.spacing.md,
        }}
      >
        <View style={{ gap: 2 }}>
          <AppText variant="heading">
            {task ? 'Editar tarefa' : 'Nova tarefa'}
          </AppText>
          <AppText variant="caption" muted>
            {routine.name}
          </AppText>
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={{ flexGrow: 0 }}
          contentContainerStyle={{ gap: theme.spacing.md }}
        >
          <TaskEditorFields state={form.form} onChange={form.update} />
          <TaskRecurrenceChips
            value={form.form.recurrence}
            onChange={recurrence => form.update({ recurrence })}
          />
        </ScrollView>
        <TaskFooter
          message={form.error ?? form.saveError}
          saving={form.saving}
          canSave={form.canSave}
          onCancel={onClose}
          onSave={() => void form.submit()}
        />
      </Card>
    </KeyboardAvoidingView>
  );
}
