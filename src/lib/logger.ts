type LogLevel = 'debug' | 'info' | 'warn' | 'error';

function write(level: LogLevel, message: string, context?: unknown): void {
  if (!__DEV__ && level === 'debug') {
    return;
  }
  const payload: unknown[] = [`[rotina] ${message}`];
  if (context !== undefined) {
    payload.push(context);
  }
  console[level](...payload);
}

export const logger = {
  debug: (message: string, context?: unknown): void =>
    write('debug', message, context),
  info: (message: string, context?: unknown): void =>
    write('info', message, context),
  warn: (message: string, context?: unknown): void =>
    write('warn', message, context),
  error: (message: string, context?: unknown): void =>
    write('error', message, context),
};
