// Test-only stubs for native modules. Never imported by production code.
jest.mock('@op-engineering/op-sqlite', () => {
  const executor = {
    execute: jest.fn(async () => ({ rows: [], rowsAffected: 0 })),
  };
  return {
    open: jest.fn(() => ({
      execute: executor.execute,
      transaction: jest.fn(async fn => fn(executor)),
      closeAsync: jest.fn(async () => undefined),
    })),
  };
});

jest.mock('react-native-bootsplash', () => ({
  hide: jest.fn(async () => undefined),
  show: jest.fn(async () => undefined),
  useHideAnimation: () => ({
    containerProps: {},
    logoProps: {},
    brandProps: {},
    ready: true,
  }),
}));

jest.mock('react-native-safe-area-context', () => {
  const mock = require('react-native-safe-area-context/jest/mock');
  return mock.default ?? mock;
});

jest.mock('react-native-mmkv', () => {
  const store = new Map();
  return {
    MMKV: jest.fn(() => ({
      getString: key => store.get(key),
      set: (key, value) => store.set(key, value),
      delete: key => store.delete(key),
      clearAll: () => store.clear(),
    })),
  };
});

jest.mock('react-native-reorderable-list', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: ({ data = [], renderItem, keyExtractor }) =>
      React.createElement(
        View,
        null,
        data.map((item, index) =>
          React.createElement(
            React.Fragment,
            { key: keyExtractor ? keyExtractor(item) : String(index) },
            renderItem({ item, index }),
          ),
        ),
      ),
    reorderItems: (data, from, to) => {
      const next = [...data];
      next.splice(to, 0, next.splice(from, 1)[0]);
      return next;
    },
    useReorderableDrag: () => jest.fn(),
  };
});

jest.mock('react-native-notify-kit', () => {
  const AuthorizationStatus = {
    NOT_DETERMINED: -1,
    DENIED: 0,
    AUTHORIZED: 1,
    PROVISIONAL: 2,
  };
  const AndroidNotificationSetting = {
    NOT_SUPPORTED: -1,
    DISABLED: 0,
    ENABLED: 1,
  };
  const AndroidImportance = { DEFAULT: 3 };
  return {
    __esModule: true,
    default: {
      getChannels: jest.fn(async () => []),
      createChannels: jest.fn(async () => undefined),
      getNotificationSettings: jest.fn(async () => ({
        authorizationStatus: 1,
        android: { alarm: 1 },
      })),
      requestPermission: jest.fn(async () => ({
        authorizationStatus: 1,
        android: { alarm: 1 },
      })),
      openNotificationSettings: jest.fn(async () => undefined),
      isBatteryOptimizationEnabled: jest.fn(async () => false),
      displayNotification: jest.fn(async () => undefined),
    },
    AuthorizationStatus,
    AndroidNotificationSetting,
    AndroidImportance,
  };
});
