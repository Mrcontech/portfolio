import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { buildCalendar } from './api/_contributions'

/** Serves /api/contributions in `npm run dev` (on Vercel the api/ function does it). */
const devContributionsApi = (): Plugin => ({
  name: 'dev-contributions-api',
  configureServer(server) {
    server.middlewares.use('/api/contributions', async (_req, res) => {
      try {
        const body = JSON.stringify(await buildCalendar())
        res.setHeader('Content-Type', 'application/json')
        res.end(body)
      } catch (err) {
        res.statusCode = 502
        res.end(JSON.stringify({ error: String(err) }))
      }
    })
  },
})

export default defineConfig({
  plugins: [react(), tailwindcss(), devContributionsApi()],
  server: { port: 5183, strictPort: true, host: true },
  preview: { port: 5183, strictPort: true, host: true },
})
