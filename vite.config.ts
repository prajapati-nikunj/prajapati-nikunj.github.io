import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * The old design drafts stay on this computer but are not part of the site, so their address
 * answers like any missing page. To look at them: npm run dev -- --mode drafts
 */
const hideDrafts = (): Plugin => ({
  name: 'hide-drafts',
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      if (!/^\/+designs(?=[/?#]|$)/i.test(request.url ?? '')) return next()
      response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
      response.end(readFileSync('public/404.html'))
    })
  },
})

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), mode !== 'drafts' && hideDrafts()],
  base: '/',
  build: {
    outDir: 'dist',
    rolldownOptions: {
      output: {
        // Split the heavy, independently-cacheable deps out of the app
        // chunk. They change far less often than portfolio content, so a copy
        // edit no longer invalidates ~all of the user's cached JS.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules\/(react|react-dom|scheduler)\// },
            { name: 'firebase', test: /node_modules\/(firebase|@firebase)\// },
          ],
        },
      },
    },
  }
}))
