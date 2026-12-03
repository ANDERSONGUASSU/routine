import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

jest.mock('../src/app/bootstrap/start-app', () => ({
  // Never resolves: keeps the app on the splash screen without natives.
  startApp: jest.fn(() => new Promise(() => undefined)),
}));

import App from '../src/app/App';

test('deve renderizar o splash quando o app está inicializando', async () => {
  const holder: { renderer?: ReactTestRenderer.ReactTestRenderer } = {};
  await ReactTestRenderer.act(() => {
    holder.renderer = ReactTestRenderer.create(<App />);
  });
  const json: unknown = holder.renderer?.toJSON();
  expect(JSON.stringify(json)).toContain('Rotina');
});
