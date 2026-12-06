import { buildTaskReminderPlan } from '../../src/domain/notifications/plan';
import type { Routine, Task } from '../../src/domain/routine/types';

const routine: Routine = {
  id: 'routine-1',
  name: 'Morning',
  startMin: 480,
  endMin: 540,
  enabled: true,
  color: null,
  icon: null,
  position: 0,
  blockPolicy: 'inherit',
  createdAt: 0,
  updatedAt: 0,
  deletedAt: null,
};

function task(overrides: Partial<Task> = {}): Task {
  return {
    id: 'task-1',
    routineId: routine.id,
    listId: null,
    title: 'Read',
    description: null,
    priority: 2,
    category: null,
    color: null,
    icon: null,
    estimatedMin: null,
    isRequired: false,
    carryOverPolicy: 'missed',
    rrule: 'FREQ=DAILY',
    dtstart: '2026-05-20',
    dueTimeMin: 480,
    reminderOffsets: [5, 10],
    position: 0,
    createdAt: 0,
    updatedAt: 0,
    deletedAt: null,
    archivedAt: null,
    ...overrides,
  };
}

describe('buildTaskReminderPlan', () => {
  it('creates stable reminders for recurring dates in the seven-day window', () => {
    const now = new Date(2026, 4, 20, 7, 0).getTime();
    const plan = buildTaskReminderPlan(now, routine, task());

    expect(plan).toHaveLength(14);
    expect(plan[0]?.id).toBe('rotina:task:task-1:2026-05-20:5');
    expect(plan[0]?.scheduledAt).toBe(new Date(2026, 4, 20, 7, 55).getTime());
  });

  it('uses the routine start and skips disabled routines and past offsets', () => {
    const now = new Date(2026, 4, 20, 7, 55).getTime();
    const noDueTime = task({
      rrule: null,
      dueTimeMin: null,
      reminderOffsets: [0, 10],
    });

    expect(buildTaskReminderPlan(now, routine, noDueTime)).toHaveLength(1);
    expect(
      buildTaskReminderPlan(now, { ...routine, enabled: false }, noDueTime),
    ).toEqual([]);
  });

  it('does not create dates that do not match the task recurrence', () => {
    const weekly = task({ rrule: 'FREQ=WEEKLY;BYDAY=MO' });
    const now = new Date(2026, 4, 20, 7, 0).getTime();

    expect(
      buildTaskReminderPlan(now, routine, weekly).map(item => item.id),
    ).toEqual([
      'rotina:task:task-1:2026-05-25:5',
      'rotina:task:task-1:2026-05-25:10',
    ]);
  });
});
