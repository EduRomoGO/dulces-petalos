import { createServer, type RequestListener } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, vi } from "vitest";

/** Starts an HTTP server before each test of the file and points API_URL to it. */
export function setUpLocalApi() {
  let respond: RequestListener = notFound;
  let server: ReturnType<typeof createServer>;

  beforeEach(async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    respond = notFound;
    server = createServer((request, response) => respond(request, response));
    await new Promise<void>((resolve) =>
      server.listen(0, "127.0.0.1", resolve),
    );
    const { port } = server.address() as AddressInfo;
    vi.stubEnv("API_URL", `http://127.0.0.1:${port}`);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    server.closeAllConnections();
    server.close();
  });

  return {
    respondWith(listener: RequestListener) {
      respond = listener;
    },
    serve(routes: Record<string, RequestListener>) {
      respond = (request, response) =>
        (routes[request.url ?? ""] ?? notFound)(request, response);
    },
  };
}

export function json(body: unknown) {
  return file("application/json", JSON.stringify(body));
}

export function file(contentType: string, body: string): RequestListener {
  return (_request, response) =>
    response.writeHead(200, { "Content-Type": contentType }).end(body);
}

const notFound: RequestListener = (_request, response) =>
  response.writeHead(404, { "Content-Type": "text/plain" }).end("Not Found");
