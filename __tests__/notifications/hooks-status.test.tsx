import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { LOAD_ERROR } from '../../src/features/notifications/hooks/useStatusLoad';
import { TEST_ERROR } from '../../src/features/notifications/hooks/run-test-notification';
import {
  useNotificationStatus,
  type NotificationStatusApi,
} from '../../src/features/notifications/hooks/useNotificationStatus';

const STATUS = {
  permission: 'granted',
  alarm: 'enabled',
  battery: 'disabled',
} as const;

const createScheduler = () => ({
  ensureChannels: jest.fn(async () => undefined),
  getStatus: jest.fn(async () => STATUS),
  requestPermission: jest.fn(async () => 'granted' as const),
  openSettings: jest.fn(async () => undefined),
  sendTest: jest.fn(async () => undefined),
  getTriggerNotificationIds: jest.fn(async () => []),
  scheduleReminder: jest.fn(async () => undefined),
  displayNow: jest.fn(async () => undefined),
  cancelReminder: jest.fn(async () => undefined),
});
type FakeScheduler = ReturnType<typeof createScheduler>;

function Probe({
  scheduler,
  onApi,
}: {
  scheduler: FakeScheduler;
  onApi: (api: NotificationStatusApi) => void;
}) {
  onApi(useNotificationStatus(scheduler));
  return null;
}

async function renderHook(scheduler: FakeScheduler) {
  const holder: { api: NotificationStatusApi | null } = { api: null };
  await act(async () => {
    ReactTestRenderer.create(
      <Probe scheduler={scheduler} onApi={api => (holder.api = api)} />,
    );
  });
  return () => {
    if (!holder.api) throw new Error('API não capturada');
    return holder.api;
  };
}

describe('useNotificationStatus', () => {
  it('deve carregar o status quando o scheduler responde', async () => {
    const api = await renderHook(createScheduler());
    expect(api().status).toEqual(STATUS);
    expect(api().loading).toBe(false);
    expect(api().error).toBeNull();
  });
  it('deve preservar o status e expor LOAD_ERROR quando getStatus falha num refresh', async () => {
    const scheduler = createScheduler();
    const api = await renderHook(scheduler);
    scheduler.getStatus.mockRejectedValueOnce(new Error('boom'));
    await act(async () => {
      api().refresh();
      await Promise.resolve();
    });
    expect(api().status).toEqual(STATUS);
    expect(api().error).toBe(LOAD_ERROR);
  });
  it('deve manter o erro de ação quando um refresh posterior tem sucesso', async () => {
    const scheduler = createScheduler();
    scheduler.requestPermission.mockRejectedValueOnce(new Error('denied'));
    const api = await renderHook(scheduler);
    let granted = true;
    await act(async () => {
      granted = await api().requestPermission();
    });
    expect(granted).toBe(false);
    expect(api().error).toBe('Não foi possível pedir a permissão.');
    await act(async () => {
      api().refresh();
      await Promise.resolve();
    });
    expect(api().status).toEqual(STATUS);
    expect(api().error).toBe('Não foi possível pedir a permissão.');
  });
  it('deve marcar testSent e depois expor erro quando sendTest resolve e rejeita', async () => {
    const scheduler = createScheduler();
    const api = await renderHook(scheduler);
    await act(async () => {
      await api().sendTest();
    });
    expect(api().testSent).toBe(true);
    expect(api().sending).toBe(false);
    expect(api().error).toBeNull();
    scheduler.sendTest.mockRejectedValueOnce(new Error('fail'));
    await act(async () => {
      await api().sendTest();
    });
    expect(api().testSent).toBe(false);
    expect(api().error).toBe(TEST_ERROR);
  });
});
