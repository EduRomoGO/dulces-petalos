// @vitest-environment node
import { http, HttpResponse } from "msw";
import { expect, test } from "vitest";
import { z } from "zod";
import { FAKE_API_URL, setUpFakeApi } from "./fake-api";
import { requestJson } from "./request";

const fakeApi = setUpFakeApi();
const schema = z.object({ value: z.number() });
const requestValue = () => requestJson("/value", schema);

test("returns the data that the schema describes", async () => {
  respondWith(() => HttpResponse.json({ value: 1, other: 2 }));

  expect(await requestValue()).toEqual({ ok: true, data: { value: 1 } });
});

test("reports a plain text 404 as not found", async () => {
  respondWith(() => new HttpResponse("Not Found", { status: 404 }));

  expect(await requestValue()).toEqual(failure("not-found"));
});

test("reports any other error status with its code", async () => {
  respondWith(() => new HttpResponse(null, { status: 503 }));

  expect(await requestValue()).toEqual({
    ok: false,
    error: { type: "http", status: 503 },
  });
});

test("reports data that does not match the schema as invalid", async () => {
  respondWith(() => HttpResponse.json({ value: "one" }));

  expect(await requestValue()).toEqual(failure("invalid-response"));
});

test("reports a body that is not JSON as invalid and logs the reason", async () => {
  respondWith(() => HttpResponse.html("<html></html>"));

  expect(await requestValue()).toEqual(failure("invalid-response"));
  expect(console.error).toHaveBeenCalledWith(
    expect.stringContaining("/value"),
    { type: "invalid-response" },
    expect.any(SyntaxError),
  );
});

test("reports a broken connection as a network failure", async () => {
  respondWith(() => HttpResponse.error());

  expect(await requestValue()).toEqual(failure("network"));
});

test("reports a connection that breaks in the middle of the body as a network failure", async () => {
  respondWith(() => {
    let sentStart = false;
    const body = new ReadableStream({
      pull(controller) {
        if (sentStart) return controller.error(new Error("Broken connection"));
        sentStart = true;
        controller.enqueue(new TextEncoder().encode("{"));
      },
    });
    return new HttpResponse(body);
  });

  expect(await requestValue()).toEqual(failure("network"));
});

function respondWith(resolver: Parameters<typeof http.get>[1]) {
  fakeApi.use(http.get(`${FAKE_API_URL}/value`, resolver));
}

function failure(type: string) {
  return { ok: false, error: { type } };
}
