import { once } from "node:events";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { imageRoutes } from "./images";
import { listRoute, productRoutes } from "./products";
import {
  type FakeResponse,
  NOT_FOUND,
  type Route,
  SERVER_ERROR,
} from "./route";

export type FakeApi = Awaited<ReturnType<typeof startFakeApi>>;

const routes = [...productRoutes, ...imageRoutes];

export async function startFakeApi() {
  let failing = false;
  let changedRoutes: Route[] = [];
  const receivedRequests: string[] = [];

  const server = createServer(({ method = "", url = "" }, response) => {
    receivedRequests.push(`${method} ${url}`);
    const { status, contentType, body } = failing
      ? SERVER_ERROR
      : findResponse([...changedRoutes, ...routes], method, url);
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
    /** Answers again with the recorded data. */
    recover() {
      failing = false;
      changedRoutes = [];
    },
    /** Answers the list of products with this body until recover() is called. */
    respondToList(body: unknown) {
      changedRoutes = [listRoute(body)];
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

function findResponse(
  candidates: Route[],
  method: string,
  url: string,
): FakeResponse {
  for (const route of candidates) {
    const pattern = new URLPattern({ pathname: route.path });
    const match = pattern.exec(url, "http://localhost");
    if (match && route.method === method) {
      return route.respond(match.pathname.groups);
    }
  }
  return NOT_FOUND;
}
