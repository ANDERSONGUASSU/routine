import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { EmptyState } from '../../../ui/components/EmptyState';
import { FAB } from '../../../ui/components/FAB';
import { Screen } from '../../../ui/components/Screen';
import { useAppTheme } from '../../../ui/theme';
import { BlockingStatusCard } from '../components/BlockingStatusCard';
import { CurrentRoutineTasks } from '../components/CurrentRoutineTasks';
import { DashboardHeader } from '../components/DashboardHeader';
import { DashboardSkeleton } from '../components/DashboardSkeleton';
import { NextRoutineCard } from '../components/NextRoutineCard';
import { NoRoutineCard } from '../components/NoRoutineCard';
import { OptionSheet } from '../components/OptionSheet';
import { useTaskActions } from '../hooks/useTaskActions';
import { useDashboard } from '../hooks/useDashboard';
import { useDashboardStore } from '../state/dashboard.store';

export function DashboardScreen() {
  const theme = useAppTheme();
  const layer = useDashboardStore(state => state.layer);
  const revision = useDashboardStore(state => state.revision);
  const { loading, error, data } = useDashboard(layer, revision);
  const { navigate } = useNavigation<{
    navigate: (name: string) => void;
  }>();

  const { sheet, routineSheet, toggleDone, openActions, close } =
    useTaskActions(
      layer,
      data,
      () => useDashboardStore.getState().revision + 1,
    );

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
            <CurrentRoutineTasks
              routine={currentRoutine}
              tasks={data.tasks}
              totalRequired={data.totalRequired}
              pendingRequired={data.pendingRequired}
              rate={data.rate}
              onToggleTask={toggleDone}
              onTaskActions={openActions}
            />
          ) : (
            <NoRoutineCard />
          )}

          {nextRoutine && nextInstance ? (
            <NextRoutineCard routine={nextRoutine} instance={nextInstance} />
          ) : null}

          <BlockingStatusCard />
        </View>
      </Screen>
      <FAB
        accessibilityLabel="Gerenciar tarefas"
        onPress={() => navigate('Routines')}
      />
      {sheet && (
        <OptionSheet
          visible={true}
          title={sheet.title}
          options={sheet.options}
          onClose={close}
        />
      )}
      {routineSheet && (
        <OptionSheet
          visible={true}
          title={routineSheet.title}
          options={routineSheet.options}
          onClose={close}
        />
      )}
    </View>
  );
}
