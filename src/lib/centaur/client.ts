import { config, requireCentaurKey } from "@/lib/config";

export class CentaurApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly requestId?: string;

  constructor(message: string, status: number, code?: string, requestId?: string) {
    super(message);
    this.name = "CentaurApiError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

let requestCount = 0;

export function getRequestCount(): number {
  return requestCount;
}

export type QueryParams = Record<string, string | number | boolean | undefined>;

const TIMEOUT_MS = 10_000;

async function request<T>(path: string, params?: QueryParams): Promise<T> {
  const url = new URL(path, config.centaurBaseUrl);
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }

  const send = async (): Promise<Response> => {
    requestCount += 1;
    const headers = { "x-api-key": requireCentaurKey(), accept: "application/json" };
    const signal = AbortSignal.timeout(TIMEOUT_MS);
    // Production: let the Next data cache absorb repeat page loads for 10 minutes.
    // Development: always fresh so local changes are visible immediately.
    return process.env.NODE_ENV === "production"
      ? fetch(url, { headers, signal, next: { revalidate: 600 } } as RequestInit)
      : fetch(url, { headers, signal, cache: "no-store" });
  };

  let res = await send();
  if (res.status === 429 || res.status === 503) {
    const retryAfter = Number(res.headers.get("retry-after") ?? "1");
    await new Promise((resolve) => setTimeout(resolve, Math.min(Number.isFinite(retryAfter) ? retryAfter : 1, 5) * 1000));
    res = await send();
  }

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as
      | { error?: { code?: string; message?: string }; requestId?: string }
      | null;
    throw new CentaurApiError(
      body?.error?.message ?? `Centaur request failed with ${res.status}`,
      res.status,
      body?.error?.code,
      body?.requestId,
    );
  }

  const body = (await res.json()) as { data: T };
  return body.data;
}

export const centaur = { get: request };

export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}
