import { View } from 'react-native';
import { AppText } from '../../../ui/components/AppText';
import { Button } from '../../../ui/components/Button';
import { useAppTheme } from '../../../ui/theme';

interface Props {
  message: string | null;
  saving: boolean;
  canSave: boolean;
  onCancel: () => void;
  onSave: () => void;
}

export function RoutineFormFooter({
  message,
  saving,
  canSave,
  onCancel,
  onSave,
}: Props) {
  const theme = useAppTheme();
  return (
    <>
      {message ? (
        <AppText variant="caption" color={theme.colors.danger}>
          {message}
        </AppText>
      ) : null}
      <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
        <View style={{ flex: 1 }}>
          <Button
            label="Cancelar"
            variant="ghost"
            onPress={onCancel}
            accessibilityLabel="Cancelar nova rotina"
          />
        </View>
        <View style={{ flex: 1 }}>
          <Button
            label={saving ? 'Salvando...' : 'Salvar'}
            onPress={onSave}
            disabled={!canSave}
            accessibilityLabel="Salvar rotina"
          />
        </View>
      </View>
    </>
  );
}
