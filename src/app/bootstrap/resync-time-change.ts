import { startApp } from './start-app';
import { syncNotifications } from '../../features/notifications/lib/sync';

export async function resyncAfterTimeChange(): Promise<void> {
  const layer = await startApp();
  await syncNotifications(layer);
}
