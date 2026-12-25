import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

/**
 * Puts the stylesheet after the page's content. The server sends a plain version of each
 * page inside #root, styled by index.html itself; with the stylesheet below it, the browser
 * shows that at once. The shop's script still waits for the stylesheet before it runs.
 */
const stylesAfterContent = () => ({
  name: 'styles-after-content',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html) {
      const links = html.match(/<link rel="stylesheet"[^>]*>/g) ?? [];
      return links.reduce((page, link) => page.replace(link, ''), html).replace('<!--page-->', () => `${links.join('')}<!--page-->`);
    },
  },
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Where the Express API runs in development. Not exposed to client code.
  const apiTarget = env.API_PROXY_TARGET || 'http://localhost:5000'

  return {
    plugins: [react(), stylesAfterContent()],
    // The server reads which files belong to which page (server/src/modules/seo/pageAssets.js).
    build: {
      manifest: true,
      // A few files instead of dozens: each one costs a round trip, which a slow connection feels most.
      // `vendor` changes rarely, so it stays in the browser's cache between updates; `shop` is what
      // nearly every page uses. Each page then adds only its own script and stylesheet.
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'vendor', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ },
              { name: 'shop', test: /src[\\/](components[\\/](ui|common|layout|icons)|services|utils|hooks|context|config|layouts|features[\\/](products|custom-frames|cart))[\\/]/ },
            ],
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      // Lets a VS Code forwarded port (https://….devtunnels.ms) reach the dev server.
      allowedHosts: ['.devtunnels.ms'],
      proxy: {
        '/api': apiTarget,
        '/uploads': apiTarget,
        '/media': apiTarget,
        '/img': apiTarget,
      },
    },
    preview: {
      port: 4173,
      proxy: {
        '/api': apiTarget,
        '/uploads': apiTarget,
        '/media': apiTarget,
        '/img': apiTarget,
      },
    },
  }
})
