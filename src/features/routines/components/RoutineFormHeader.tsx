import { AppText } from '../../../ui/components/AppText';
import { useAppTheme } from '../../../ui/theme';

interface Props {
  overlap: boolean;
}

export function RoutineFormHeader({ overlap }: Props) {
  const theme = useAppTheme();
  return (
    <>
      <AppText variant="heading">Nova rotina</AppText>
      <AppText variant="caption" muted>
        Escolha um preset ou informe nome e janela.
      </AppText>
      {overlap ? (
        <AppText variant="caption" color={theme.colors.warning}>
          Aviso: esta janela se sobrepõe a outra rotina ativa.
        </AppText>
      ) : null}
    </>
  );
}
