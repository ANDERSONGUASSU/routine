import { Alert, View } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { AppText } from '../../../ui/components/AppText';
import { Card } from '../../../ui/components/Card';
import { EmptyState } from '../../../ui/components/EmptyState';
import { FAB } from '../../../ui/components/FAB';
import { Screen } from '../../../ui/components/Screen';
import { useAppTheme } from '../../../ui/theme';
import { BlockingStatusCard } from '../components/BlockingStatusCard';
import { CurrentRoutineCard } from '../components/CurrentRoutineCard';
import { DashboardHeader } from '../components/DashboardHeader';
import { DashboardSkeleton } from '../components/DashboardSkeleton';
import { NextRoutineCard } from '../components/NextRoutineCard';
import { useDashboard } from '../hooks/useDashboard';
import { useDashboardStore } from '../state/dashboard.store';

export function DashboardScreen() {
  const theme = useAppTheme();
  const layer = useDashboardStore(state => state.layer);
  const revision = useDashboardStore(state => state.revision);
  const { loading, error, data } = useDashboard(layer, revision);

  if (loading) {
    return (
      <Screen scroll>
        <DashboardSkeleton />
      </Screen>
    );
  }

  if (error || !data) {
    return (
      <Screen>
        <EmptyState
          title="Não foi possível carregar"
          description={error ?? 'Sem dados para hoje.'}
        />
      </Screen>
    );
  }

  const currentInstance = data.current;
  const nextInstance = data.next;
  const currentRoutine = currentInstance
    ? data.routines.find(routine => routine.id === currentInstance.routineId) ??
      null
    : null;
  const nextRoutine = nextInstance
    ? data.routines.find(routine => routine.id === nextInstance.routineId) ??
      null
    : null;

  return (
    <View style={{ flex: 1 }}>
      <Screen scroll>
        <View style={{ gap: theme.spacing.lg }}>
          <DashboardHeader now={data.now} today={data.today} />

          {currentRoutine && currentInstance ? (
            <CurrentRoutineCard
              routine={currentRoutine}
              tasks={data.tasks}
              totalRequired={data.totalRequired}
              pendingRequired={data.pendingRequired}
              rate={data.rate}
            />
          ) : (
            <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Sparkles size={24} color={theme.colors.accent} />
              <View style={{ flex: 1, marginLeft: theme.spacing.md, gap: 2 }}>
                <AppText weight="600">Nenhuma rotina agora</AppText>
                <AppText variant="caption" muted>
                  Aproveite o tempo livre até a próxima janela.
                </AppText>
              </View>
            </Card>
          )}

          {nextRoutine && nextInstance ? (
            <NextRoutineCard routine={nextRoutine} instance={nextInstance} />
          ) : null}

          <BlockingStatusCard />
        </View>
      </Screen>
      <FAB
        accessibilityLabel="Nova tarefa"
        onPress={() =>
          Alert.alert('Nova tarefa', 'O editor de tarefas chega na Fase 2.')
        }
      />
    </View>
  );
}
