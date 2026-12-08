/**
 * Reads a server-only variable on both platforms: from a Cloudflare `env` binding when one is passed,
 * otherwise from `process.env` (Vercel, `npm run dev`, and the Worker through `nodejs_compat`).
 * Web-standard only: no `node:` imports, so it runs in either runtime.
 */
export type EnvBindings = Readonly<Record<string, unknown>>;

interface MaybeProcess {
  process?: { env?: Record<string, string | undefined> };
}

export function readEnv(name: string, bindings?: EnvBindings): string | undefined {
  const bound = bindings?.[name];
  if (typeof bound === "string" && bound !== "") return bound;
  const value = (globalThis as MaybeProcess).process?.env?.[name];
  return value === "" ? undefined : value;
}
