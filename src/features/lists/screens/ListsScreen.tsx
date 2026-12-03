import { useCallback, useEffect, useState } from 'react';
import { Alert, Modal, TextInput, View } from 'react-native';
import type { TaskList } from '../../../domain/routine/types';
import { useDashboardStore } from '../../dashboard/state/dashboard.store';
import { AppText } from '../../../ui/components/AppText';
import { Button } from '../../../ui/components/Button';
import { Card } from '../../../ui/components/Card';
import { EmptyState } from '../../../ui/components/EmptyState';
import { FAB } from '../../../ui/components/FAB';
import { Screen } from '../../../ui/components/Screen';
import { useAppTheme } from '../../../ui/theme';

export function ListsScreen() {
  const layer = useDashboardStore(state => state.layer);
  const bump = useDashboardStore(state => state.bump);
  const [lists, setLists] = useState<TaskList[]>([]);
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<TaskList | null>(null);
  const theme = useAppTheme();

  const reload = useCallback(async () => {
    if (layer) setLists(await layer.repositories.lists.listLists());
  }, [layer]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setVisible(true);
  };
  const openEdit = (list: TaskList) => {
    setEditing(list);
    setName(list.name);
    setVisible(true);
  };
  const save = async () => {
    if (!layer || name.trim().length === 0) return;
    const now = layer.clock.now();
    if (editing) {
      await layer.repositories.lists.updateList({
        ...editing,
        name: name.trim(),
        updatedAt: now,
      });
    } else {
      const position =
        lists.reduce((max, item) => Math.max(max, item.position), 0) + 10;
      await layer.repositories.lists.insertList({
        id: layer.ids.next('list'),
        name: name.trim(),
        color: null,
        icon: null,
        position,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      });
    }
    setVisible(false);
    await reload();
    bump();
  };
  const remove = (list: TaskList) => {
    Alert.alert('Excluir lista', `Remover "${list.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () =>
          void (async () => {
            if (!layer) return;
            await layer.repositories.lists.deleteList(
              list.id,
              layer.clock.now(),
            );
            await reload();
            bump();
          })(),
      },
    ]);
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen scroll>
        <View style={{ gap: theme.spacing.md }}>
          <AppText variant="heading">Listas</AppText>
          {lists.length === 0 ? (
            <EmptyState
              title="Nenhuma lista"
              description="Organize tarefas fora das rotinas."
            />
          ) : (
            lists.map(list => (
              <Card key={list.id} style={{ gap: theme.spacing.sm }}>
                <AppText weight="600">{list.name}</AppText>
                <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
                  <View style={{ flex: 1 }}>
                    <Button
                      label="Editar"
                      variant="ghost"
                      onPress={() => openEdit(list)}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Button
                      label="Excluir"
                      variant="ghost"
                      onPress={() => remove(list)}
                    />
                  </View>
                </View>
              </Card>
            ))
          )}
        </View>
      </Screen>
      <FAB accessibilityLabel="Criar lista" onPress={openCreate} />
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            padding: theme.spacing.lg,
            backgroundColor: theme.colors.overlay,
          }}
        >
          <Card style={{ gap: theme.spacing.md }}>
            <AppText variant="heading">
              {editing ? 'Editar lista' : 'Nova lista'}
            </AppText>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Nome da lista"
              accessibilityLabel="Nome da lista"
              style={{
                borderWidth: 1,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.md,
                padding: theme.spacing.md,
                color: theme.colors.text,
              }}
            />
            <Button
              label="Salvar"
              onPress={() => void save()}
              disabled={name.trim().length === 0}
            />
            <Button
              label="Cancelar"
              variant="ghost"
              onPress={() => setVisible(false)}
            />
          </Card>
        </View>
      </Modal>
    </View>
  );
}
