export type FakeResponse = {
  status: number;
  contentType: string;
  body: string | Buffer;
};

export type Route = {
  method: string;
  /** A URLPattern pathname, such as "/api/v1/product/:id". */
  path: string;
  respond: (params: Record<string, string | undefined>) => FakeResponse;
};

export const NOT_FOUND = text(404, "Not Found");
export const SERVER_ERROR = text(500, "Internal Server Error");

export function json(body: unknown): FakeResponse {
  return {
    status: 200,
    contentType: "application/json; charset=utf-8",
    body: JSON.stringify(body),
  };
}

function text(status: number, body: string): FakeResponse {
  return { status, contentType: "text/plain; charset=utf-8", body };
}
