module.exports = {
  root: true,
  extends: '@react-native',
  ignorePatterns: ['android/', 'ios/', 'coverage/', 'commitlint.config.mjs'],
  rules: {
    // Estilos dinâmicos usam tokens do tema em runtime; StyleSheet não é obrigatório no projeto.
    'react-native/no-inline-styles': 'off',
    // `void` marca explicitamente fire-and-forget de ações assíncronas em handlers.
    'no-void': 'off',
  },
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
