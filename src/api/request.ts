import { Agent } from "undici";
import type { z } from "zod";
import { readEnv } from "./env";

export type ApiError =
  | { type: "network" }
  | { type: "not-found" }
  | { type: "http"; status: number }
  | { type: "invalid-response" };

export type ApiResult<Data> =
  { ok: true; data: Data } | { ok: false; error: ApiError };

const CACHE_SECONDS = 60 * 60;
const TIMEOUT_MS = 10_000;

// The agents set the timeouts because Next.js drops an AbortSignal when it
// refreshes its cache, and does not deduplicate the requests that have one.
const timeouts = { headersTimeout: TIMEOUT_MS, bodyTimeout: TIMEOUT_MS };
const strictAgent = new Agent({
  ...timeouts,
  connect: { timeout: TIMEOUT_MS },
});
const invalidCertificateAgent = new Agent({
  ...timeouts,
  connect: { timeout: TIMEOUT_MS, rejectUnauthorized: false },
});

export async function requestJson<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
): Promise<ApiResult<z.output<Schema>>> {
  const result = await request(path, (response) => response.text());
  if (!result.ok) return result;

  const parsed = schema.safeParse(parseJson(result.data));
  return parsed.success
    ? { ok: true, data: parsed.data }
    : fail(path, { type: "invalid-response" }, parsed.error);
}

export async function request<Data>(
  path: string,
  readBody: (response: Response) => Promise<Data>,
): Promise<ApiResult<Data>> {
  const env = readEnv();
  const init = {
    dispatcher: env.API_ALLOW_INVALID_CERTIFICATE
      ? invalidCertificateAgent
      : strictAgent,
    // A redirect could take the certificate exception to another domain.
    redirect: "error",
    next: { revalidate: CACHE_SECONDS },
  } as const;

  try {
    const response = await fetch(new URL(path, env.API_URL), init);

    if (response.status === 404) {
      return { ok: false, error: { type: "not-found" } };
    }
    if (!response.ok) {
      return fail(path, { type: "http", status: response.status });
    }
    return { ok: true, data: await readBody(response) };
  } catch (cause) {
    return fail(path, { type: "network" }, cause);
  }
}

export function fail(
  path: string,
  error: ApiError,
  cause?: unknown,
): { ok: false; error: ApiError } {
  console.error(`The API request to ${path} failed`, error, cause);
  return { ok: false, error };
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
