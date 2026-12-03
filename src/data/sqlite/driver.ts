export type SqlValue = string | number | null;

export type SqlRow = Record<string, SqlValue>;

export interface SqlExecutor {
  execute(
    sql: string,
    params?: SqlValue[],
  ): Promise<{ rows: SqlRow[]; rowsAffected: number }>;
}

export interface SqliteDriver extends SqlExecutor {
  transaction(fn: (tx: SqlExecutor) => Promise<void>): Promise<void>;
  close(): Promise<void>;
}
