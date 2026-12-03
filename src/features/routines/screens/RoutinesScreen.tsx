import { useState } from 'react';
import type { Routine } from '../../../domain/routine/types';
import { Button } from '../../../ui/components/Button';
import { EmptyState } from '../../../ui/components/EmptyState';
import { Screen } from '../../../ui/components/Screen';
import { TaskListModal } from '../../tasks';
import { RoutineFormModal } from '../components/RoutineFormModal';
import { RoutinesEmptyState } from '../components/RoutinesEmptyState';
import { RoutinesList } from '../components/RoutinesList';
import { RoutinesSkeleton } from '../components/RoutinesSkeleton';
import { useRoutines } from '../hooks/useRoutines';
import type { RoutineFormValues, RoutinesScreenProps } from '../routines.types';

export function RoutinesScreen({ layer, onChanged }: RoutinesScreenProps) {
  const [creating, setCreating] = useState(false);
  const [openRoutine, setOpenRoutine] = useState<Routine | null>(null);
  const {
    routines,
    loading,
    error,
    reload,
    toggleEnabled,
    saveWindow,
    createRoutine,
    deleteRoutine,
  } = useRoutines(layer, onChanged);

  const closeCreate = () => setCreating(false);
  const handleCreate = async (values: RoutineFormValues) => {
    await createRoutine(values);
    closeCreate();
  };
  const closeTasks = () => setOpenRoutine(null);

  const createModal = (
    <RoutineFormModal
      visible={creating}
      routines={routines}
      onClose={closeCreate}
      onSave={handleCreate}
    />
  );
  const tasksModal = openRoutine ? (
    <TaskListModal
      visible
      routine={openRoutine}
      layer={layer}
      onClose={closeTasks}
      onChanged={onChanged}
    />
  ) : null;

  if (loading) {
    return <RoutinesSkeleton />;
  }

  if (error) {
    return (
      <Screen>
        <EmptyState
          title="Não foi possível carregar"
          description={error}
          action={
            <Button label="Tentar novamente" onPress={() => void reload()} />
          }
        />
      </Screen>
    );
  }

  if (routines.length === 0) {
    return (
      <>
        <RoutinesEmptyState onCreate={() => setCreating(true)} />
        {createModal}
      </>
    );
  }

  return (
    <>
      <RoutinesList
        routines={routines}
        onCreate={() => setCreating(true)}
        onToggle={toggleEnabled}
        onSaveWindow={saveWindow}
        onDelete={item => void deleteRoutine(item)}
        onOpenTasks={setOpenRoutine}
      />
      {createModal}
      {tasksModal}
    </>
  );
}
