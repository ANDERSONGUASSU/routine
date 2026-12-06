import { createRepositories } from '../../src/data/composition';
import { runMigrations } from '../../src/data/sqlite/migrate';
import { createSqliteTestDriver } from '../support/sqlite-test-driver';
import { NOW } from '../support/fixtures';

describe('notification preferences repository', () => {
  it('uses defaults and persists changed preferences', async () => {
    const driver = createSqliteTestDriver();
    await runMigrations(driver);
    const { notificationPreferences } = createRepositories(driver);

    expect(await notificationPreferences.get()).toMatchObject({
      enabled: true,
      taskRemindersEnabled: true,
      defaultOffsets: [10],
    });
    await notificationPreferences.set(
      { enabled: false, defaultOffsets: [0, 15] },
      NOW,
    );
    expect(await notificationPreferences.get()).toMatchObject({
      enabled: false,
      defaultOffsets: [0, 15],
    });
    await driver.close();
  });

  it('falls back for malformed persisted values', async () => {
    const driver = createSqliteTestDriver();
    await runMigrations(driver);
    const { notificationPreferences, settings } = createRepositories(driver);
    await settings.set('notifications.enabled', 'broken', NOW);
    await settings.set('notifications.defaultOffsets', 'not-json', NOW);

    expect(await notificationPreferences.get()).toMatchObject({
      enabled: true,
      defaultOffsets: [10],
    });
    await driver.close();
  });
});
