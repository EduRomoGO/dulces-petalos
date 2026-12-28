import { expect, type Page, test } from "@playwright/test";
import { once } from "node:events";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { stripVTControlCharacters } from "node:util";
import { startApp } from "../../../../e2e/app";
import products from "../../../../e2e/fake-api/data/products.json";
import { type FakeApi, startFakeApi } from "../../../../e2e/fake-api/fake-api";

type Role = Parameters<Page["getByRole"]>[0];
type Command = (...args: string[]) => string | Promise<string>;

const { VERIFY_SESSION_DIRECTORY = "", VERIFY_EVIDENCE_DIRECTORY = "" } =
  process.env;
const BUILD_ID_FILE = path.join(__dirname, "../../../../.next/BUILD_ID");

/**
 * Keeps one browser page, one application, and one fake API alive, and runs on
 * them the commands that verify.mjs sends.
 */
test("verification session", async ({ page }) => {
  const api = await startFakeApi();
  try {
    const buildId = await readFile(BUILD_ID_FILE, "utf8");
    const app = await startApp(api.url);
    try {
      await serveCommands(page, api, app.url, buildId);
    } finally {
      await writeFile(
        path.join(VERIFY_EVIDENCE_DIRECTORY, "app.log"),
        await app.stop(),
      );
    }
  } finally {
    await api.stop();
  }
});

async function serveCommands(
  page: Page,
  api: FakeApi,
  appUrl: string,
  buildId: string,
) {
  const commands = createCommands(page, api, appUrl);
  const stopped = Promise.withResolvers<void>();

  async function answer(request: IncomingMessage, response: ServerResponse) {
    const [name = "", ...args] = await readCommand(request);
    let ok = true;
    let output = "";
    try {
      if (name === "stop") {
        response.on("finish", () => stopped.resolve());
      } else {
        const command = commands.get(name);
        if (!command) throw new Error(`Unknown command: ${name}`);
        output = await command(...args);
      }
    } catch (error) {
      ok = false;
      output = stripVTControlCharacters(
        error instanceof Error ? error.message : String(error),
      );
    }
    await appendFile(
      path.join(VERIFY_EVIDENCE_DIRECTORY, "commands.log"),
      `${new Date().toISOString()} ${ok ? "ok  " : "FAIL"} ${JSON.stringify([name, ...args])}\n${output}\n\n`,
    );
    response.writeHead(ok ? 200 : 422).end(output);
  }

  const server = createServer((request, response) => {
    void answer(request, response);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");

  // verify.mjs waits for this file, so it is written when all is ready.
  await writeFile(
    path.join(VERIFY_SESSION_DIRECTORY, "session.json"),
    JSON.stringify({
      controlUrl: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
      appUrl,
      buildId,
      evidence: VERIFY_EVIDENCE_DIRECTORY,
    }),
  );

  await stopped.promise;
  server.close();
  server.closeAllConnections();
}

function createCommands(page: Page, api: FakeApi, appUrl: string) {
  const find = (role = "", name?: string) =>
    page.getByRole(
      role as Role,
      name === undefined ? {} : { name, exact: true },
    );
  const location = () => page.url().replace(appUrl, "");
  const snapshot = async () =>
    `URL: ${location()}\nTitle: ${await page.title()}\n${await page.locator("body").ariaSnapshot()}`;

  return new Map<string, Command>(
    Object.entries<Command>({
      async goto(target = "/") {
        const response = await page.goto(new URL(target, appUrl).href);
        return `${response?.status()} ${location()}`;
      },
      async back() {
        await page.goBack();
        return location();
      },
      async forward() {
        await page.goForward();
        return location();
      },
      async reload() {
        await page.reload();
        return location();
      },
      async click(role, name) {
        await find(role, name).click();
        return location();
      },
      async fill(role, name, value = "") {
        await find(role, name).fill(value);
        return location();
      },
      async press(key = "") {
        await page.keyboard.press(key);
        return location();
      },
      async viewport(width, height) {
        await page.setViewportSize({
          width: Number(width),
          height: Number(height),
        });
        return `${width}x${height}`;
      },
      async "expect-url"(expected = "") {
        await expect(page).toHaveURL(new URL(expected, appUrl).href);
        return location();
      },
      async "expect-visible"(role, name) {
        await expect(find(role, name)).toBeVisible();
        return "visible";
      },
      async "expect-focused"(role, name) {
        await expect(find(role, name)).toBeFocused();
        return "focused";
      },
      async "expect-count"(role, count) {
        await expect(find(role)).toHaveCount(Number(count));
        return `${count}`;
      },
      async "expect-text"(role, text = "") {
        await expect(find(role)).toHaveText(text);
        return text;
      },
      snapshot,
      async proof(name = "") {
        if (!/^[\w-]+(\/[\w-]+)*$/.test(name)) {
          throw new Error("Name the proof as <feature>/<state>.");
        }
        const file = path.join(VERIFY_EVIDENCE_DIRECTORY, name);
        await mkdir(path.dirname(file), { recursive: true });
        await page.waitForLoadState("networkidle");
        await page.screenshot({ path: `${file}.png`, fullPage: true });
        await writeFile(`${file}.aria.txt`, `${await snapshot()}\n`);
        return `${file}.png\n${file}.aria.txt`;
      },
      async http(target = "/") {
        const response = await page.request.get(new URL(target, appUrl).href);
        const type = response.headers()["content-type"] ?? "";
        const body = type.startsWith("text/") ? await response.text() : "";
        return `${response.status()} ${type}\n${body}`.trim();
      },
      api(action) {
        if (action === "fail") api.fail();
        else if (action === "recover") api.recover();
        else if (action === "invalid-product") {
          const [first, ...others] = products;
          api.respondToList([{ ...first, name: undefined }, ...others]);
        } else if (action !== "requests") {
          throw new Error(
            "Use: api fail | recover | invalid-product | requests",
          );
        }
        return action === "requests" ? api.requests().join("\n") : action;
      },
      async health() {
        // The application rejects this name before it calls the API, so the
        // check leaves the cache and the request list as they are.
        const { status } = await fetch(new URL("/images/-", appUrl));
        if (status !== 404) throw new Error(`/images/- answered ${status}`);
        return `page at ${page.url()}, ${api.requests().length} API requests`;
      },
    }),
  );
}

async function readCommand(request: IncomingMessage): Promise<string[]> {
  let body = "";
  for await (const chunk of request) body += chunk;
  return JSON.parse(body) as string[];
}
