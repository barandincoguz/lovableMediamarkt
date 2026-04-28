export type LogContext = {
  context?: string;
  componentStack?: string;
  digest?: string;
};

export function logError(error: unknown, ctx: LogContext = {}): void {
  const err = error instanceof Error ? error : new Error(String(error));
  // eslint-disable-next-line no-console
  console.error("[error]", {
    context: ctx.context,
    message: err.message,
    stack: err.stack,
    ...ctx,
  });
}
