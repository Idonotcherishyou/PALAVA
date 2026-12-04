import { defineConfig, loadEnv } from 'vite';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';

/**
 * Local development only: lets `npm run dev` answer /api/* requests using the
 * same files Vercel deploys from the /api folder, so the waitlist form can be
 * tested without the Vercel CLI. Has no effect on the production build.
 */
function devApi() {
  return {
    name: 'palava-dev-api',
    configureServer(server) {
      // Make keys from a private .env.local file (never committed) available
      // to the /api code locally, e.g. RESEND_API_KEY for testing emails.
      const env = loadEnv(server.config.mode, server.config.root, '');
      for (const [key, value] of Object.entries(env)) process.env[key] ??= value;

      server.middlewares.use(async (req, res, next) => {
        const match = req.url && req.url.match(/^\/api\/([\w-]+)/);
        if (!match) return next();
        try {
          const mod = await server.ssrLoadModule(`/api/${match[1]}.js`);
          const handler = mod[req.method];
          if (!handler) { res.statusCode = 405; return res.end(); }

          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const headers = Object.fromEntries(
            Object.entries(req.headers).filter(([, v]) => typeof v === 'string')
          );
          const request = new Request(`http://localhost${req.url}`, {
            method: req.method,
            headers,
            body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
          });

          const response = await handler(request);
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (err) {
          console.error(err);
          res.statusCode = 500;
          res.end('Dev API error');
        }
      });
    },
  };
}

/**
 * Link previews need the site's full address (https://…) in their tags.
 * On Vercel this is the production domain, which Vercel provides at build
 * time — so adding a custom domain later updates the tags automatically.
 * Set SITE_URL in Vercel's environment variables to override it.
 */
function siteUrl() {
  const url = process.env.SITE_URL
    || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
    || 'http://localhost:5173';
  return {
    name: 'palava-site-url',
    transformIndexHtml: html => html.replaceAll('__SITE_URL__', url.replace(/\/$/, '')),
  };
}

const page = path => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  plugins: [react(), devApi(), siteUrl()],
  build: {
    rollupOptions: {
      // Each entry becomes its own page: /, /privacy/, /terms/, /survey/ and /susu/
      input: {
        main: page('./index.html'),
        privacy: page('./privacy/index.html'),
        terms: page('./terms/index.html'),
        survey: page('./survey/index.html'),
        susu: page('./susu/index.html'),
      },
    },
  },
});
