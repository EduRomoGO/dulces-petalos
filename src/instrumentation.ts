import { readEnv } from "./api/env";

// Next.js runs this once, before the server accepts requests.
export function register() {
  readEnv();
}
