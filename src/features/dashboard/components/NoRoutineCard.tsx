import { View } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { AppText } from '../../../ui/components/AppText';
import { Card } from '../../../ui/components/Card';
import { useAppTheme } from '../../../ui/theme';

export function NoRoutineCard() {
  const theme = useAppTheme();
  return (
    <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Sparkles size={24} color={theme.colors.accent} />
      <View style={{ flex: 1, marginLeft: theme.spacing.md, gap: 2 }}>
        <AppText weight="600">Nenhuma rotina agora</AppText>
        <AppText variant="caption" muted>
          Aproveite o tempo livre até a próxima janela.
        </AppText>
      </View>
    </Card>
  );
}
