import type { z } from "zod";
import { connectionOptions } from "./connection";
import { readEnv } from "./env";

export type ApiError =
  | { type: "network" }
  | { type: "not-found" }
  | { type: "http"; status: number }
  | { type: "invalid-response" };

export type ApiResult<Data> =
  { ok: true; data: Data } | { ok: false; error: ApiError };

const CACHE_SECONDS = 5 * 60;

export async function requestJson<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
): Promise<ApiResult<z.output<Schema>>> {
  const result = await request(path, (response) => response.text());
  if (!result.ok) return result;

  let body: unknown;
  try {
    body = JSON.parse(result.data);
  } catch (cause) {
    return fail(path, { type: "invalid-response" }, cause);
  }

  const parsed = schema.safeParse(body);
  return parsed.success
    ? { ok: true, data: parsed.data }
    : fail(path, { type: "invalid-response" }, parsed.error);
}

export async function request<Data>(
  path: string,
  readBody: (response: Response) => Promise<Data>,
): Promise<ApiResult<Data>> {
  const url = new URL(path, readEnv().API_URL);
  const init = {
    ...connectionOptions(),
    next: { revalidate: CACHE_SECONDS },
  };

  try {
    const response = await fetch(url, init);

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
