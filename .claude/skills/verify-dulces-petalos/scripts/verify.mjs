#!/usr/bin/env node
// Drives a private instance of the application. Run it without arguments to
// see the commands.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const USAGE = `Usage: npm run -s verify -- <command>

  launch [--reuse-build]          build, then start the application, its fake API, and a browser
  doctor                          check that the session is worth driving
  stop                            stop the session and keep the evidence

  goto <path>                     open a page and print its HTTP status
  back | forward | reload
  click <role> <name>             the name is the exact accessible name
  fill <role> <name> <value>
  press <key>                     such as Tab, Enter, Shift+Tab
  viewport <width> <height>

  expect-url <path>               each expect-* waits up to 5 seconds
  expect-visible <role> <name>
  expect-focused <role> <name>
  expect-count <role> <number>
  expect-text <role> <text>

  snapshot                        print the URL, the title, and the ARIA tree
  proof <feature>/<state>         save a screenshot and an ARIA snapshot
  http <path>                     GET without the browser: status, type, and text body
  api fail | recover             break or repair the fake API
  api invalid-product            send the first product of the list without its name
  api requests                   list what the fake API received

VERIFY_SESSION names the session (default: "default"). Each name has its own instance.`;

const ROOT = path.join(import.meta.dirname, "../../../..");
const CONFIG = path.join(import.meta.dirname, "playwright.config.ts");
const BASE = path.join(ROOT, "ignore/verify");
const BUILD_ID_FILE = path.join(ROOT, ".next/BUILD_ID");
const BUILD_INPUTS = ["src", "next.config.ts", "package-lock.json"];
const START_TIMEOUT_MS = 30_000;
const COMMAND_TIMEOUT_MS = 30_000;
const STOP_TIMEOUT_MS = 10_000;

const session = process.env.VERIFY_SESSION ?? "default";
if (!/^[\w-]+$/.test(session)) fail(`Invalid session name: ${session}`);
const directory = path.join(BASE, "sessions", session);

const [command, ...args] = process.argv.slice(2);
if (!command || command === "help" || command === "--help") {
  console.log(USAGE);
} else if (command === "launch") {
  await launch(args.includes("--reuse-build"));
} else if (command === "doctor") {
  await doctor();
} else if (command === "stop") {
  await stop();
} else {
  const { ok, output } = await send([command, ...args]);
  if (!ok) fail(output);
  console.log(output);
}

async function launch(reuseBuild) {
  if (isRunning(directory)) {
    fail(`Session "${session}" is already running. Stop it first.`);
  }
  if (reuseBuild) {
    const problem = buildProblem();
    if (problem) fail(`${problem} Launch without --reuse-build.`);
  } else {
    build();
  }

  const startedAt = new Date().toISOString().replace(/[:.]/g, "-");
  const evidence = path.join(BASE, "evidence", `${startedAt}-${session}`);
  rmSync(directory, { recursive: true, force: true });
  mkdirSync(directory, { recursive: true });
  mkdirSync(evidence, { recursive: true });

  const logFile = path.join(directory, "session.log");
  const log = openSync(logFile, "a");
  // Its own process group, so that stop can also end the processes it starts.
  const runner = spawn(
    process.execPath,
    [
      path.join(ROOT, "node_modules/@playwright/test/cli.js"),
      "test",
      "--config",
      CONFIG,
    ],
    {
      cwd: ROOT,
      detached: true,
      stdio: ["ignore", log, log],
      env: {
        ...process.env,
        VERIFY_SESSION_DIRECTORY: directory,
        VERIFY_EVIDENCE_DIRECTORY: evidence,
      },
    },
  );
  runner.unref();
  writeFileSync(path.join(directory, "pid"), String(runner.pid));

  const deadline = Date.now() + START_TIMEOUT_MS;
  while (!readSession()) {
    if (runner.exitCode !== null || Date.now() > deadline) {
      await stop();
      fail(`The session did not start.\n${readFileSync(logFile, "utf8")}`);
    }
    await sleep(100);
  }
  console.log(`Application: ${readSession().appUrl}\nEvidence: ${evidence}`);
}

function build() {
  const live = runningSessions();
  if (live.length > 0) {
    fail(
      `A build would replace the files that these sessions serve: ${live.join(", ")}. Stop them, or use --reuse-build.`,
    );
  }
  const { status, stdout, stderr } = spawnSync("npm", ["run", "build"], {
    cwd: ROOT,
    encoding: "utf8",
  });
  if (status !== 0) fail(`The build failed.\n${stdout}${stderr}`);
}

async function doctor() {
  const { ok, output } = await send(["health"]);
  if (!ok) fail(`The application does not answer.\n${output}`);

  const { appUrl, buildId, evidence } = readSession();
  const problem =
    buildProblem() ??
    (readFileSync(BUILD_ID_FILE, "utf8") === buildId
      ? undefined
      : "Another build replaced the one that this session serves.");
  if (problem) fail(`${problem} Stop the session and launch it again.`);

  console.log(
    `Healthy: ${appUrl}, build ${buildId}, ${output}\nEvidence: ${evidence}`,
  );
}

async function stop() {
  const evidence = readSession()?.evidence;
  if (isRunning(directory)) {
    const pid = readPid(directory);
    const deadline = Date.now() + STOP_TIMEOUT_MS;
    if (readSession()) await post(["stop"], STOP_TIMEOUT_MS).catch(() => {});
    while (isRunning(directory) && readSession() && Date.now() < deadline) {
      await sleep(100);
    }
    if (isRunning(directory)) {
      process.kill(-pid, "SIGKILL");
      console.error("The session did not stop by itself, so it was killed.");
    }
  }
  rmSync(path.join(directory, "session.json"), { force: true });
  rmSync(path.join(directory, "pid"), { force: true });
  console.log(evidence ? `Stopped. Evidence: ${evidence}` : "Stopped.");
}

async function send(message) {
  if (!readSession() || !isRunning(directory)) {
    fail(`Session "${session}" is not running. Launch it first.`);
  }
  try {
    return await post(message, COMMAND_TIMEOUT_MS);
  } catch (error) {
    fail(`Session "${session}" does not answer. Stop it.\n${error}`);
  }
}

async function post(message, timeout) {
  const response = await fetch(readSession().controlUrl, {
    method: "POST",
    body: JSON.stringify(message),
    signal: AbortSignal.timeout(timeout),
  });
  return { ok: response.ok, output: await response.text() };
}

function buildProblem() {
  if (!existsSync(BUILD_ID_FILE)) return "There is no build.";
  const builtAt = statSync(BUILD_ID_FILE).mtimeMs;
  const isStale = BUILD_INPUTS.some(
    (input) => lastChange(path.join(ROOT, input)) > builtAt,
  );
  return isStale ? "The source code is newer than the build." : undefined;
}

function lastChange(entry) {
  const stats = statSync(entry);
  if (!stats.isDirectory()) return stats.mtimeMs;
  return Math.max(
    stats.mtimeMs,
    ...readdirSync(entry).map((name) => lastChange(path.join(entry, name))),
  );
}

function runningSessions() {
  const parent = path.join(BASE, "sessions");
  if (!existsSync(parent)) return [];
  return readdirSync(parent).filter((name) =>
    isRunning(path.join(parent, name)),
  );
}

/** Also checks the command, because the system can give the PID to another process. */
function isRunning(sessionDirectory) {
  const pid = readPid(sessionDirectory);
  if (!pid) return false;
  try {
    const processCommand = execFileSync(
      "ps",
      ["-ww", "-o", "command=", "-p", String(pid)],
      { encoding: "utf8" },
    );
    return processCommand.includes(CONFIG);
  } catch {
    return false;
  }
}

function readPid(sessionDirectory) {
  const file = path.join(sessionDirectory, "pid");
  return existsSync(file) ? Number(readFileSync(file, "utf8")) : undefined;
}

function readSession() {
  try {
    return JSON.parse(
      readFileSync(path.join(directory, "session.json"), "utf8"),
    );
  } catch {
    // The file is missing, or the session is still writing it.
    return undefined;
  }
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
