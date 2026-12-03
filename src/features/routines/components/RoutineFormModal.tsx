import { KeyboardAvoidingView, Modal, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Routine } from '../../../domain/routine/types';
import { Card } from '../../../ui/components/Card';
import { useAppTheme } from '../../../ui/theme';
import { useRoutineForm } from '../hooks/useRoutineForm';
import type { RoutineFormValues } from '../routines.types';
import { FormField, TimeFields } from './RoutineFormFields';
import { RoutineFormFooter } from './RoutineFormFooter';
import { RoutineFormHeader } from './RoutineFormHeader';
import { RoutinePresets } from './RoutinePresets';

export interface RoutineFormModalProps {
  visible: boolean;
  routines: Routine[];
  onClose: () => void;
  onSave: (values: RoutineFormValues) => Promise<void>;
}

type BodyProps = Omit<RoutineFormModalProps, 'visible'>;

export function RoutineFormModal({
  visible,
  routines,
  onClose,
  onSave,
}: RoutineFormModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      {visible ? (
        <RoutineFormBody
          routines={routines}
          onClose={onClose}
          onSave={onSave}
        />
      ) : null}
    </Modal>
  );
}

function RoutineFormBody({ routines, onClose, onSave }: BodyProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const form = useRoutineForm(routines, onSave);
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
          paddingBottom: Math.max(insets.bottom, theme.spacing.lg),
          gap: theme.spacing.md,
        }}
      >
        <RoutineFormHeader overlap={form.overlap} />
        <FormField
          label="Nome"
          value={form.name}
          onChange={form.setName}
          accessibilityLabel="Nome da rotina"
          placeholder="Ex.: Sono"
        />
        <RoutinePresets onSelect={form.applyPreset} />
        <TimeFields
          start={form.start}
          end={form.end}
          onStart={form.setStart}
          onEnd={form.setEnd}
        />
        <RoutineFormFooter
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
