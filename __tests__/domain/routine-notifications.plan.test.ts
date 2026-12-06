import { buildRoutineReminderPlan } from '../../src/domain/notifications/routine-plan';
import { makeRoutine } from '../support/fixtures-routine';

const settings = {
  enabled: true,
  routineStartEnabled: true,
  routineEndEnabled: true,
};

describe('buildRoutineReminderPlan', () => {
  it('uses local daily times and places an overnight end on the next date', () => {
    const now = new Date(2026, 4, 20, 20, 0).getTime();
    const routine = makeRoutine({ startMin: 22 * 60, endMin: 60 });
    const plan = buildRoutineReminderPlan(now, routine, settings);

    expect(plan).toHaveLength(2);
    expect(plan[0]).toMatchObject({
      id: 'rotina:routine:routine-1:start',
      scheduledAt: new Date(2026, 4, 20, 22, 0).getTime(),
      repeatDaily: true,
    });
    expect(plan[1]).toMatchObject({
      id: 'rotina:routine:routine-1:end',
      scheduledAt: new Date(2026, 4, 21, 1, 0).getTime(),
      repeatDaily: true,
    });
  });

  it('omits disabled routines and independently disabled events', () => {
    const now = new Date(2026, 4, 20, 7, 0).getTime();
    expect(
      buildRoutineReminderPlan(now, makeRoutine({ enabled: false }), settings),
    ).toEqual([]);
    expect(
      buildRoutineReminderPlan(now, makeRoutine(), {
        ...settings,
        routineStartEnabled: false,
      }).map(item => item.reference),
    ).toEqual(['routineEnd']);
  });
});
