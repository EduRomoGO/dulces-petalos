// @vitest-environment node
import { createServer, type RequestListener, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api } from "@/api";

const externalOrchid = {
  id: "ZmGrkLRPXOTpxsU4jjAcv",
  name: "Orquídea",
  binomialName: "Ophrys tenthredinifera",
  price: 4.95,
  imgUrl: "https://dulces-petalos.jakala.es/images/orchid.jpeg",
  wateringsPerWeek: 1,
  fertilizerType: "phosphorus",
  heightInCm: 30,
};
const orchid = {
  id: "ZmGrkLRPXOTpxsU4jjAcv",
  name: "Orquídea",
  binomialName: "Ophrys tenthredinifera",
  price: 4.95,
  imgUrl: "/images/orchid.jpeg",
  wateringsPerWeek: 1,
  fertilizerType: "phosphorus",
};

let server: Server;
let respond: RequestListener;

beforeEach(async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  server = createServer((request, response) => respond(request, response));
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  vi.stubEnv("API_URL", `http://127.0.0.1:${port}`);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  server.closeAllConnections();
  server.close();
});

test("lists the products", async () => {
  serve({ "/api/v1/product": json([externalOrchid]) });

  expect(await api.products.list()).toEqual({ ok: true, data: [orchid] });
});

test("gets a product by its id", async () => {
  serve({ [`/api/v1/product/${orchid.id}`]: json(externalOrchid) });

  expect(await api.products.get(orchid.id)).toEqual({ ok: true, data: orchid });
});

test("keeps an id inside the product path", async () => {
  serve({ "/api/v1/other": json(externalOrchid) });

  expect(await api.products.get("../other")).toEqual(failure("not-found"));
});

test("accepts a fertilizer that it does not know", async () => {
  serve({
    "/api/v1/product/1": json({ ...externalOrchid, fertilizerType: "iron" }),
  });

  expect(await api.products.get("1")).toMatchObject({
    data: { fertilizerType: "iron" },
  });
});

test("reports a plain text 404 as not found", async () => {
  serve({});

  expect(await api.products.get("missing")).toEqual(failure("not-found"));
});

test("reports any other error status with its code", async () => {
  respond = (_request, response) => response.writeHead(503).end();

  expect(await api.products.list()).toEqual({
    ok: false,
    error: { type: "http", status: 503 },
  });
});

test.each([
  ["is not JSON", "<html></html>"],
  ["lacks a field", JSON.stringify([{ ...externalOrchid, name: undefined }])],
])("reports a response that %s as invalid", async (_case, body) => {
  respond = (_request, response) => response.end(body);

  expect(await api.products.list()).toEqual(failure("invalid-response"));
});

test("reports a broken connection as a network failure", async () => {
  respond = (request) => request.socket.destroy();

  expect(await api.products.list()).toEqual(failure("network"));
});

test("reports a connection that breaks in the middle of the body as a network failure", async () => {
  respond = (request, response) => {
    response.writeHead(200, { "Content-Length": 100 });
    response.write("[", () => request.socket.destroy());
  };

  expect(await api.products.list()).toEqual(failure("network"));
});

test("does not follow a redirect", async () => {
  respond = (request, response) =>
    request.url === "/api/v1/product"
      ? response.writeHead(302, { Location: "/other" }).end()
      : json([externalOrchid])(request, response);

  expect(await api.products.list()).toEqual(failure("network"));
});

test("gets an image", async () => {
  serve({ "/images/orchid.jpeg": file("image/jpeg", "bytes") });

  const image = await api.images.get("orchid.jpeg");

  expect(image).toMatchObject({ data: { contentType: "image/jpeg" } });
  expect(image.ok && new TextDecoder().decode(image.data.bytes)).toBe("bytes");
});

test.each([
  "../api/v1/product",
  "..%2Fsecret.jpeg",
  "//other.com/a.jpeg",
  "..",
])("rejects the image name %s without a request", async (fileName) => {
  const listener = vi.fn(file("image/jpeg", "bytes"));
  respond = listener;

  expect(await api.images.get(fileName)).toEqual(failure("not-found"));
  expect(listener).not.toHaveBeenCalled();
});

test.each(["text/html", "image/svg+xml"])(
  "rejects an image with the content type %s",
  async (contentType) => {
    respond = file(contentType, "<svg></svg>");

    expect(await api.images.get("orchid.jpeg")).toEqual(
      failure("invalid-response"),
    );
  },
);

test.each([
  ["is missing", undefined],
  ["is not a URL", "dulces-petalos"],
])("names API_URL in the error when it %s", async (_case, value) => {
  vi.stubEnv("API_URL", value);

  await expect(api.products.list()).rejects.toThrow("API_URL");
});

function serve(routes: Record<string, RequestListener>) {
  respond = (request, response) => {
    const route = routes[request.url ?? ""];
    if (route) return route(request, response);
    response.writeHead(404, { "Content-Type": "text/plain" }).end("Not Found");
  };
}

function json(body: unknown) {
  return file("application/json", JSON.stringify(body));
}

function file(contentType: string, body: string): RequestListener {
  return (_request, response) =>
    response.writeHead(200, { "Content-Type": contentType }).end(body);
}

function failure(type: string) {
  return { ok: false, error: { type } };
}
