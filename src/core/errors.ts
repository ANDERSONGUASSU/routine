export type AppErrorCode =
  | 'invalid_date'
  | 'not_found'
  | 'db_error'
  | 'invalid_state';

export class AppError extends Error {
  readonly code: AppErrorCode;

  constructor(code: AppErrorCode, message: string) {
    super(message);
    this.name = 'AppError';
    this.code = code;
  }
}
