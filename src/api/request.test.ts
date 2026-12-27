// @vitest-environment node
import { expect, test } from "vitest";
import { z } from "zod";
import { file, json, setUpLocalApi } from "./local-api";
import { requestJson } from "./request";

const localApi = setUpLocalApi();
const schema = z.object({ value: z.number() });
const requestValue = () => requestJson("/value", schema);

test("returns the data that the schema describes", async () => {
  localApi.serve({ "/value": json({ value: 1, other: 2 }) });

  expect(await requestValue()).toEqual({ ok: true, data: { value: 1 } });
});

test("reports a plain text 404 as not found", async () => {
  localApi.serve({});

  expect(await requestValue()).toEqual(failure("not-found"));
});

test("reports any other error status with its code", async () => {
  localApi.respondWith((_request, response) => response.writeHead(503).end());

  expect(await requestValue()).toEqual({
    ok: false,
    error: { type: "http", status: 503 },
  });
});

test("reports data that does not match the schema as invalid", async () => {
  localApi.serve({ "/value": json({ value: "one" }) });

  expect(await requestValue()).toEqual(failure("invalid-response"));
});

test("reports a body that is not JSON as invalid and logs the reason", async () => {
  localApi.serve({ "/value": file("text/html", "<html></html>") });

  expect(await requestValue()).toEqual(failure("invalid-response"));
  expect(console.error).toHaveBeenCalledWith(
    expect.stringContaining("/value"),
    { type: "invalid-response" },
    expect.any(SyntaxError),
  );
});

test("reports a broken connection as a network failure", async () => {
  localApi.respondWith((request) => request.socket.destroy());

  expect(await requestValue()).toEqual(failure("network"));
});

test("reports a connection that breaks in the middle of the body as a network failure", async () => {
  localApi.respondWith((request, response) => {
    response.writeHead(200, { "Content-Length": 100 });
    response.write("{", () => request.socket.destroy());
  });

  expect(await requestValue()).toEqual(failure("network"));
});

function failure(type: string) {
  return { ok: false, error: { type } };
}
