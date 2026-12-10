import React from 'react';
import { act, create } from 'react-test-renderer';
import { PermissionHealthSection } from '../../src/features/settings/components/PermissionHealthSection';

const mockStatus = {
  accessibilityEnabled: false,
  notificationsEnabled: true,
  exactAlarmEnabled: true,
  batteryOptimizationIgnored: false,
  usageAccessGranted: true,
};

jest.mock('../../src/native/routine', () => ({
  routine: {
    getPermissionStatus: jest.fn(async () => mockStatus),
    openAccessibilitySettings: jest.fn(async () => undefined),
    openAppDetails: jest.fn(async () => undefined),
    openNotificationSettings: jest.fn(async () => undefined),
    openExactAlarmSettings: jest.fn(async () => undefined),
    openBatterySettings: jest.fn(async () => undefined),
    openAutostartSettings: jest.fn(async () => undefined),
  },
}));

jest.mock('../../src/ui/theme', () => ({
  useAppTheme: () => ({
    colors: {
      surfaceAlt: '#eee',
      warning: '#d97706',
      muted: '#71717a',
      success: '#16a34a',
      accent: '#7c3aed',
      border: '#e4e4e7',
      text: '#18181b',
    },
    spacing: { sm: 8, md: 12, xl: 24 },
    radius: { md: 12 },
  }),
}));

jest.mock('../../src/ui/components/AppText', () => {
  const R = require('react');
  const { Text } = require('react-native');
  return {
    AppText: ({ children }: { children: React.ReactNode }) =>
      R.createElement(Text, null, children),
  };
});

jest.mock('../../src/ui/components/Button', () => {
  const R = require('react');
  const { Pressable, Text } = require('react-native');
  return {
    Button: ({ label, onPress }: { label: string; onPress: () => void }) =>
      R.createElement(
        Pressable,
        { onPress },
        R.createElement(Text, null, label),
      ),
  };
});

async function flush() {
  await act(async () => {
    await Promise.resolve();
  });
}

describe('PermissionHealthSection', () => {
  it('mostra alerta quando acessibilidade está desativada', async () => {
    let tree!: ReturnType<typeof create>;
    await act(async () => {
      tree = create(React.createElement(PermissionHealthSection));
    });
    await flush();
    const texts = tree.root
      .findAllByType('Text' as never)
      .map((n: any) => String(n.props.children));
    expect(texts.join(' ')).toContain('Acessibilidade desativada');
  });

  it('lista itens de permissão', async () => {
    let tree!: ReturnType<typeof create>;
    await act(async () => {
      tree = create(React.createElement(PermissionHealthSection));
    });
    await flush();
    const texts = tree.root
      .findAllByType('Text' as never)
      .map((n: any) => String(n.props.children))
      .join(' ');
    expect(texts).toContain('Acessibilidade');
    expect(texts).toContain('Início automático (MIUI)');
  });
});
