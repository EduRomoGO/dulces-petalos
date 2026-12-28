import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, mkdtemp, readdir, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const ROOT = path.join(__dirname, "..");
const NEXT_BIN = path.join(ROOT, "node_modules/next/dist/bin/next");
export const SITE_URL = "https://dulces-petalos.example";

/**
 * Starts the built application with an empty cache of its own. Next.js keeps
 * API responses and optimized images in .next/cache, so a shared directory
 * would carry them from one test to another.
 */
export async function startApp(apiUrl: string) {
  const directory = await mkdtemp(path.join(tmpdir(), "dulces-petalos-e2e-"));
  await linkEntries(
    ROOT,
    directory,
    (name) => name !== ".next" && !name.startsWith(".env"),
  );
  await linkEntries(
    path.join(ROOT, ".next"),
    path.join(directory, ".next"),
    (name) => name !== "cache",
  );

  const server = spawn(
    process.execPath,
    [NEXT_BIN, "start", directory, "--port", "0"],
    {
      env: {
        ...process.env,
        NODE_ENV: "production",
        API_URL: apiUrl,
        SITE_URL,
      },
    },
  );
  let log = "";

  const url = await new Promise<string>((resolve, reject) => {
    const readOutput = (chunk: Buffer) => {
      log += chunk.toString();
      const address = /http:\/\/localhost:\d+/.exec(log);
      if (address && log.includes("Ready in")) resolve(address[0]);
    };
    server.stdout.on("data", readOutput);
    server.stderr.on("data", readOutput);
    server.on("error", reject);
    server.on("exit", () =>
      reject(new Error(`Next.js did not start.\n${log}`)),
    );
  });

  return {
    url,
    /** Stops the server and returns everything that it logged. */
    async stop() {
      if (server.exitCode === null && server.signalCode === null) {
        server.kill();
        await once(server, "exit");
      }
      await rm(directory, { recursive: true });
      return log;
    },
  };
}

async function linkEntries(
  from: string,
  to: string,
  isIncluded: (name: string) => boolean,
) {
  await mkdir(to, { recursive: true });
  const names = (await readdir(from)).filter(isIncluded);
  await Promise.all(
    names.map((name) => symlink(path.join(from, name), path.join(to, name))),
  );
}
