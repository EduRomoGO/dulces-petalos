import { Agent } from "undici";
import { readEnv } from "./env";
import { TIMEOUT_MS } from "./timeout";

// The agents set the timeouts because Next.js drops an AbortSignal when it
// refreshes its cache, and does not deduplicate the requests that have one.
const timeouts = { headersTimeout: TIMEOUT_MS, bodyTimeout: TIMEOUT_MS };
const strictAgent = new Agent({
  ...timeouts,
  connect: { timeout: TIMEOUT_MS },
});
// To remove the certificate exception, follow
// docs/adr/0007-certificate-exception-for-the-api.md.
const invalidCertificateAgent = new Agent({
  ...timeouts,
  connect: { timeout: TIMEOUT_MS, rejectUnauthorized: false },
});

export function connectionOptions() {
  return {
    dispatcher: readEnv().API_ALLOW_INVALID_CERTIFICATE
      ? invalidCertificateAgent
      : strictAgent,
    // A redirect could take the certificate exception to another domain.
    redirect: "error",
  } as const;
}
