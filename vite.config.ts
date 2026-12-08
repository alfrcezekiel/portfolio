import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from "path"
import { existsSync } from "fs"
import tailwindcss from '@tailwindcss/vite'

/**
 * Runs the Vercel functions in /api during `npm run dev`, so the live activity
 * cards work locally. In production Vercel runs them itself.
 */
function vercelApiInDev(): Plugin {
  return {
    name: 'vercel-api-in-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        // One or more path segments (`/api/github`, `/api/music/recent`), as Vercel maps nested files.
        // Segments can't start with `_` or contain dots, so `api/_lib` and `..` are never served.
        const match = req.url?.match(/^\/api\/((?:[a-z0-9-]+\/)*[a-z0-9-]+)(?:\?.*)?$/)
        if (!match || req.method !== 'GET') return next()
        if (!existsSync(path.join(server.config.root, 'api', `${match[1]}.ts`))) return next()
        try {
          const mod = await server.ssrLoadModule(`/api/${match[1]}.ts`)
          if (typeof mod.GET !== 'function') return next()
          const response: Response = await mod.GET(new Request(`http://localhost${req.url}`))
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (err) {
          server.config.logger.error(`[api] ${req.url}: ${err instanceof Error ? err.message : String(err)}`)
          res.statusCode = 500
          res.end('{"error":"upstream","message":"The local function failed."}')
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Server-only secrets (GITHUB_TOKEN) from .env.local; never exposed to the browser.
  for (const [key, value] of Object.entries(loadEnv(mode, process.cwd(), ''))) {
    process.env[key] ??= value
  }
  return {
    plugins: [react(), tailwindcss(), vercelApiInDev()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  }
})
