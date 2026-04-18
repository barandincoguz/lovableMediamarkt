type LogLevel = "info" | "warn" | "error";

const formatMessage = (level: LogLevel, message: string, context?: any) => {
  const timestamp = new Date().toISOString();
  const contextStr = context
    ? ` | Context: ${JSON.stringify(context, (key, value) => (typeof value === "bigint" ? value.toString() : value))}`
    : "";
  return `[${timestamp}] [${level.toUpperCase()}] ${message}${contextStr}`;
};

export const logger = {
  info: (message: string, context?: any) => {
    console.log(formatMessage("info", message, context));
  },
  warn: (message: string, context?: any) => {
    console.warn(formatMessage("warn", message, context));
  },
  error: (message: string, error?: any, context?: any) => {
    const errorDetails = error instanceof Error ? { message: error.message, stack: error.stack } : error;
    console.error(formatMessage("error", message, { ...context, error: errorDetails }));
  }
};
