import { useMemo, useState } from 'react';
import { TextInput, View } from 'react-native';
import type { Routine } from '../../../domain/routine/types';
import { AppText } from '../../../ui/components/AppText';
import { Button } from '../../../ui/components/Button';
import { useAppTheme } from '../../../ui/theme';
import { formatMinutes, hasOverlap, parseTime } from '../lib/window';

interface Props {
  routine: Routine;
  routines: Routine[];
  onSave: (startMin: number, endMin: number) => Promise<void>;
  onCancel: () => void;
}

export function RoutineWindowEditor({
  routine,
  routines,
  onSave,
  onCancel,
}: Props) {
  const theme = useAppTheme();
  const [start, setStart] = useState(formatMinutes(routine.startMin));
  const [end, setEnd] = useState(formatMinutes(routine.endMin));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const overlap = useOverlap(start, end, routine.id, routines);

  const handleSave = async () => {
    const s = parseTime(start);
    const e = parseTime(end);
    if (s === null || e === null) {
      setError('Use o formato HH:mm, por exemplo 06:30.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onSave(s, e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ gap: theme.spacing.sm, marginTop: theme.spacing.md }}>
      <TimeFields
        start={start}
        end={end}
        name={routine.name}
        onStart={setStart}
        onEnd={setEnd}
      />
      {overlap ? (
        <AppText variant="caption" color={theme.colors.warning}>
          Aviso: esta janela se sobrepõe a outra rotina ativa.
        </AppText>
      ) : null}
      {error ? (
        <AppText variant="caption" color={theme.colors.danger}>
          {error}
        </AppText>
      ) : null}
      <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
        <View style={{ flex: 1 }}>
          <Button label="Cancelar" variant="ghost" onPress={onCancel} />
        </View>
        <View style={{ flex: 1 }}>
          <Button
            label={saving ? 'Salvando...' : 'Salvar'}
            onPress={handleSave}
            disabled={saving}
          />
        </View>
      </View>
    </View>
  );
}

function useOverlap(
  start: string,
  end: string,
  id: string,
  routines: Routine[],
) {
  return useMemo(() => {
    const s = parseTime(start);
    const e = parseTime(end);
    if (s === null || e === null) return false;
    return hasOverlap({ id, enabled: true, startMin: s, endMin: e }, routines);
  }, [start, end, id, routines]);
}

function TimeFields(props: {
  start: string;
  end: string;
  name: string;
  onStart: (v: string) => void;
  onEnd: (v: string) => void;
}) {
  const theme = useAppTheme();
  const style = {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    color: theme.colors.text,
    backgroundColor: theme.colors.surface,
  };
  return (
    <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
      <TextInput
        value={props.start}
        onChangeText={props.onStart}
        placeholder="HH:mm"
        placeholderTextColor={theme.colors.muted}
        maxLength={5}
        accessibilityLabel={`Início da rotina ${props.name}`}
        style={style}
      />
      <TextInput
        value={props.end}
        onChangeText={props.onEnd}
        placeholder="HH:mm"
        placeholderTextColor={theme.colors.muted}
        maxLength={5}
        accessibilityLabel={`Fim da rotina ${props.name}`}
        style={style}
      />
    </View>
  );
}
