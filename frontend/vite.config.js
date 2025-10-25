import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
        ws: true,
        configure: (proxy, _options) => {
          // Helpful logging for proxy lifecycle
          proxy.on('error', (err, _req, _res) => {
            console.log('proxy error', err);
          });
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            console.log('Sending Request to the Target:', req.method, req.url);
          });

          // When the backend sets cookies with attributes like 'Secure' and 'SameSite=None',
          // the browser may reject them during local HTTP dev. Modify Set-Cookie headers
          // so cookies are accepted in development (strip Secure / adjust SameSite).
          proxy.on('proxyRes', (proxyRes, req, res) => {
            try {
              const setCookieHeader = proxyRes.headers && proxyRes.headers['set-cookie'];
              if (setCookieHeader && Array.isArray(setCookieHeader)) {
                const rewritten = setCookieHeader.map((cookie) => {
                  // Remove Secure attribute so cookie is set over HTTP in dev
                  let c = cookie.replace(/;\s*Secure/gi, '');
                  // If SameSite=None is present, leave it or change to Lax for dev
                  c = c.replace(/;\s*SameSite=None/gi, '; SameSite=Lax');
                  return c;
                });
                // Overwrite header on proxy response and on client response
                proxyRes.headers['set-cookie'] = rewritten;
                try { res.setHeader('set-cookie', rewritten); } catch (e) { /* ignore */ }
                console.log('Rewrote Set-Cookie headers for dev proxy');
              }
            } catch (e) {
              console.error('Error rewriting Set-Cookie header:', e);
            }
            console.log('Received Response from the Target:', proxyRes.statusCode, req.url);
          });
        },
        cookieDomainRewrite: {
          '*': ''
        },
        cookiePathRewrite: {
          '*': '/'
        }
      }
    }
  },
  plugins: [react(), tailwindcss()],
})
