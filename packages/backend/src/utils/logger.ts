type LogMeta = Record<string, unknown>;

const timestamp = (): string => new Date().toISOString();
const redact = (meta?: LogMeta): LogMeta | undefined => {
  if (!meta) return undefined;
  const sensitive = new Set(['password', 'token', 'accessToken', 'refreshToken', 'authorization']);
  return Object.fromEntries(Object.entries(meta).map(([key, value]) => [key, sensitive.has(key) ? '[REDACTED]' : value]));
};

export const logger = {
  info(message: string, meta?: LogMeta): void {
    console.info(`[${timestamp()}] INFO: ${message}`, redact(meta) ?? '');
  },
  warn(message: string, meta?: LogMeta): void {
    console.warn(`[${timestamp()}] WARN: ${message}`, redact(meta) ?? '');
  },
  error(message: string, meta?: LogMeta): void {
    console.error(`[${timestamp()}] ERROR: ${message}`, redact(meta) ?? '');
  },
};
