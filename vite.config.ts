import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = env.VITE_DEV_PROXY_TARGET || 'http://localhost:3000'

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      proxy: {
        '^/(auth|users|customers|projects|tickets|comments|attachments|notifications|sla-calendars|sla-policies|ticket-categories|workflows|audit-logs|reports|api-keys|health)':
          {
            target: proxyTarget,
            changeOrigin: true,
            bypass(request) {
              const accept = request.headers.accept ?? ''
              if (accept.includes('text/html')) return '/index.html'
            },
          },
      },
    },
  }
})
