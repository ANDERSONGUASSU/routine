module.exports = {
  root: true,
  extends: '@react-native',
  ignorePatterns: ['android/', 'ios/', 'coverage/', 'commitlint.config.mjs'],
  overrides: [
    {
      files: [
        'jest.config.js',
        'jest.setup.js',
        '**/__tests__/**/*.{js,ts,tsx}',
        '**/*.test.{js,ts,tsx}',
      ],
      env: { jest: true },
    },
  ],
};
