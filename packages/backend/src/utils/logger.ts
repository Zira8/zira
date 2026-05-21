export function logInfo(message: string, meta?: Record<string, unknown>): void {
  console.log(`[${new Date().toISOString()}] INFO: ${message}`, meta ? JSON.stringify(meta) : '');
}

export function logError(message: string, error?: Error | unknown, meta?: Record<string, unknown>): void {
  console.error(`[${new Date().toISOString()}] ERROR: ${message}`, error instanceof Error ? error.message : error, meta ? JSON.stringify(meta) : '');
}

export function logWarn(message: string, meta?: Record<string, unknown>): void {
  console.warn(`[${new Date().toISOString()}] WARN: ${message}`, meta ? JSON.stringify(meta) : '');
}
