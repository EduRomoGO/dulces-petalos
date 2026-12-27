import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
// The recorded response of the real API to GET /api/v1/product.
import products from "./products.json";

export type FakeApi = Awaited<ReturnType<typeof startFakeApi>>;

const LIST_PATH = "/api/v1/product";

export async function startFakeApi() {
  const image = await readFile(path.join(__dirname, "product.jpeg"));
  let failing = false;

  const server = createServer((request, response) => {
    const requestPath = request.url ?? "";

    if (failing) {
      return send(response, 500, "text/plain", "Internal Server Error");
    }
    if (requestPath === LIST_PATH) {
      return sendJson(response, products);
    }
    if (
      products.some(({ imgUrl }) => new URL(imgUrl).pathname === requestPath)
    ) {
      return send(response, 200, "image/jpeg", image);
    }

    const product = products.find(
      ({ id }) => requestPath === `${LIST_PATH}/${id}`,
    );
    return product
      ? sendJson(response, product)
      : send(response, 404, "text/plain; charset=utf-8", "Not Found");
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
    async stop() {
      server.close();
      server.closeAllConnections();
      await once(server, "close");
    },
  };
}

function sendJson(response: ServerResponse, body: unknown) {
  send(response, 200, "application/json; charset=utf-8", JSON.stringify(body));
}

function send(
  response: ServerResponse,
  status: number,
  contentType: string,
  body: string | Buffer,
) {
  response.writeHead(status, { "Content-Type": contentType }).end(body);
}
