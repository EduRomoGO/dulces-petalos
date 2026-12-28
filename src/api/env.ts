import { z } from "zod";

const envSchema = z.object({
  API_URL: z.url({ protocol: /^https?$/ }),
  API_ALLOW_INVALID_CERTIFICATE: z.stringbool().default(false),
  SITE_URL: z.url({ protocol: /^https?$/ }),
});

export function readEnv() {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    throw new Error(
      `Invalid environment variables. See .env.example.\n${z.prettifyError(result.error)}`,
    );
  }

  return result.data;
}
