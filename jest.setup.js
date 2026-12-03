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
