import { useState } from 'react';
import { Modal } from 'react-native';
import type { Task } from '../../../domain/routine/types';
import type { TaskListModalProps } from '../tasks.types';
import { TaskEditorModal } from './TaskEditorModal';
import { TaskListSheet } from './TaskListSheet';

interface EditorState {
  visible: boolean;
  task: Task | null;
}

const CLOSED: EditorState = { visible: false, task: null };

export function TaskListModal({
  visible,
  routine,
  layer,
  onClose,
  onChanged,
}: TaskListModalProps) {
  const [editor, setEditor] = useState<EditorState>(CLOSED);
  const openCreate = () => setEditor({ visible: true, task: null });
  const openEdit = (task: Task) => setEditor({ visible: true, task });
  const closeEditor = () => setEditor(CLOSED);
  const handleSaved = () => {
    closeEditor();
    onChanged?.();
  };
  const listVisible = visible && !editor.visible;
  return (
    <>
      <Modal
        visible={listVisible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        {listVisible ? (
          <TaskListSheet
            routine={routine}
            layer={layer}
            onClose={onClose}
            onChanged={onChanged}
            onCreate={openCreate}
            onEdit={openEdit}
          />
        ) : null}
      </Modal>
      <TaskEditorModal
        visible={visible && editor.visible}
        routine={routine}
        task={editor.task}
        layer={layer}
        onClose={closeEditor}
        onSaved={handleSaved}
      />
    </>
  );
}
