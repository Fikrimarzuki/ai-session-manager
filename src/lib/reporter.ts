export type ErrorEvent = {
  id: string;
  at: string;
  name: string;
  message: string;
  stack?: string;
  context?: Record<string, unknown>;
};

const MAX = 50;

function getStore(): ErrorEvent[] {
  const g = globalThis as typeof globalThis & {
    __errorEvents?: ErrorEvent[];
  };

  if (!g.__errorEvents) g.__errorEvents = [] as ErrorEvent[];
  return g.__errorEvents as ErrorEvent[];
}

function toError(e: unknown): { name: string; message: string; stack?: string } {
  if (e instanceof Error) return { name: e.name, message: e.message, stack: e.stack };
  return { name: "UnknownError", message: String(e) };
}

export const reporter = {
  captureException(error: unknown, context?: Record<string, unknown>) {
    const err = toError(error);

    const event: ErrorEvent = {
      id: crypto.randomUUID(),
      at: new Date().toISOString(),
      ...err,
      context,
    };

    const store = getStore();
    store.unshift(event);
    store.splice(MAX);

    console.error("[error-monitor]", event);
  },

  getEvents(): ErrorEvent[] {
    return getStore();
  },

  clear() {
    const store = getStore();
    store.length = 0;
  },
};
