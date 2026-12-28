import { once } from "node:events";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { imageRoutes } from "./images";
import { productRoutes } from "./products";
import { type FakeResponse, NOT_FOUND, SERVER_ERROR } from "./route";

export type FakeApi = Awaited<ReturnType<typeof startFakeApi>>;

const routes = [...productRoutes, ...imageRoutes].map((route) => ({
  ...route,
  pattern: new URLPattern({ pathname: route.path }),
}));

export async function startFakeApi() {
  let failing = false;
  const receivedRequests: string[] = [];

  const server = createServer(({ method = "", url = "" }, response) => {
    receivedRequests.push(`${method} ${url}`);
    const { status, contentType, body } = failing
      ? SERVER_ERROR
      : findResponse(method, url);
    response.writeHead(status, { "Content-Type": contentType }).end(body);
  });

  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;

  return {
    url: `http://127.0.0.1:${port}`,
    /** Answers every request with a 500 until recover() is called. */
    fail() {
      failing = true;
    },
    recover() {
      failing = false;
    },
    requests(): readonly string[] {
      return [...receivedRequests];
    },
    async stop() {
      server.close();
      server.closeAllConnections();
      await once(server, "close");
    },
  };
}

function findResponse(method: string, url: string): FakeResponse {
  for (const route of routes) {
    const match = route.pattern.exec(url, "http://localhost");
    if (match && route.method === method) {
      return route.respond(match.pathname.groups);
    }
  }
  return NOT_FOUND;
}
