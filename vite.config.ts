import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

/**
 * The website talks to the PH Remote backend on the SAME origin (`/api/v1`).
 * The backend's refresh cookie is HttpOnly + SameSite=Strict on path /api/v1/auth and its CSRF cookie is
 * host-only, so a cross-origin API cannot keep a customer signed in. In development Vite proxies /api to the
 * backend; in production the edge proxy does the same (see deploy/nginx-website.conf).
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.DEV_API_PROXY_TARGET || 'http://localhost:4000';
  // Sub-path hosting (e.g. GitHub Pages project site "/PH-Desk-flow/"). Defaults to "/" for dev and nginx.
  const rawBase = env.VITE_BASE_PATH?.trim() || '/';
  const base = `/${rawBase.replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/$/, '/');
  return {
    base,
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: {
      port: 5176,
      strictPort: true,
      proxy: { '/api': { target, changeOrigin: true, ws: false } },
    },
    preview: { port: 4176, proxy: { '/api': { target, changeOrigin: true } } },
    build: { target: 'es2022', sourcemap: false, chunkSizeWarningLimit: 600 },
  };
});
