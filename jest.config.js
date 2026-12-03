const transformIgnore = [
  'node_modules/(?!(',
  '(jest-)?react-native',
  '|@react-native(-community)?',
  '|@react-navigation',
  '|@op-engineering',
  '|@shopify/flash-list',
  '|@gorhom',
  '|lucide-react-native',
  '|react-native-svg',
  '|react-native-safe-area-context',
  '|react-native-screens',
  '|react-native-gesture-handler',
  '|react-native-reanimated',
  '|react-native-worklets',
  '|react-native-mmkv',
  '|react-native-bootsplash',
  '|react-native-gifted-charts',
  '|react-native-reorderable-list',
  ')/)',
].join('');

const assetTransformer = require.resolve(
  '@react-native/jest-preset/jest/assetFileTransformer.js',
);

module.exports = {
  preset: '@react-native/jest-preset',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testPathIgnorePatterns: ['/node_modules/', '/__tests__/(.*/)?support/'],
  transformIgnorePatterns: [transformIgnore],
  transform: {
    '^.+\\.(js|mjs|ts|tsx)$': 'babel-jest',
    '^.+\\.(bmp|gif|jpg|jpeg|mp4|png|psd|svg|webp)$': assetTransformer,
  },
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.d.ts'],
};
