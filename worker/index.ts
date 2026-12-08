/**
 * Cloudflare Worker for the Cloudflare copy of the site (spec 002).
 * Placeholder until 002-2: hands every request to the static assets.
 */
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
