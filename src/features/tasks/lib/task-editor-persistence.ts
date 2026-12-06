import type { DataLayer } from '../../../data/data-layer';
import type { Routine, Task, TaskItem } from '../../../domain/routine/types';
import { applyValues, buildTask, nextPosition } from './task-crud';
import { formToValues } from './task-form';
import type { TaskFormState } from '../tasks.types';
import type { TaskFormCheck } from './task-validation';

async function persistSubtasks(
  taskId: string,
  text: string,
  layer: DataLayer,
): Promise<void> {
  const now = layer.clock.now();
  const items: TaskItem[] = text
    .split('\n')
    .map(title => title.trim())
    .filter(title => title.length > 0)
    .map((title, index) => ({
      id: layer.ids.next('task_item'),
      taskId,
      title,
      done: false,
      position: index * 10,
      createdAt: now,
      updatedAt: now,
    }));
  await layer.repositories.taskItems.replaceTaskItems(taskId, items);
}

export async function persistTask(
  layer: DataLayer,
  routine: Routine,
  task: Task | null,
  form: TaskFormState,
  check: TaskFormCheck,
): Promise<Task> {
  const values = formToValues(form, check);
  if (task) {
    const updated = applyValues(task, values, layer);
    await layer.repositories.tasks.updateTask(updated);
    await persistSubtasks(task.id, values.subtasks, layer);
    return updated;
  }
  const tasks = await layer.repositories.tasks.listTasksByRoutine(routine.id);
  const created = buildTask(values, {
    layer,
    routineId: routine.id,
    position: nextPosition(tasks),
  });
  await layer.repositories.tasks.insertTask(created);
  await persistSubtasks(created.id, values.subtasks, layer);
  return created;
}
