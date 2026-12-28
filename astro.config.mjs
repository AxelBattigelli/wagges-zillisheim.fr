import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

function hasFileExtension(pathname) {
  return /\.[^/]+$/.test(pathname);
}

function appendTrailingSlash(req) {
  if (!req.url) return;
  const url = new URL(req.url, 'http://localhost');
  const { pathname, search } = url;
  if (
    pathname === '/' ||
    pathname.endsWith('/') ||
    pathname.startsWith('/@') ||
    pathname.startsWith('/_') ||
    hasFileExtension(pathname)
  ) {
    return;
  }
  req.url = `${pathname}/${search}`;
}

function localTrailingSlash() {
  const install = (server) => {
    const handle = (req, _res, next) => {
      appendTrailingSlash(req);
      next();
    };
    const entry = { route: '', handle };
    const placeFirst = () => {
      const stack = server.middlewares.stack;
      const index = stack.indexOf(entry);
      if (index !== -1) stack.splice(index, 1);
      stack.unshift(entry);
    };
    placeFirst();
    queueMicrotask(placeFirst);
    setTimeout(placeFirst, 0);
  };

  return {
    name: 'local-trailing-slash',
    hooks: {
      'astro:server:setup': ({ server }) => install(server),
    },
  };
}

export default defineConfig({
  site: 'https://wagges-zillisheim.fr',
  trailingSlash: 'always',
  integrations: [
    localTrailingSlash(),
    sitemap({
      filter: (page) => !page.includes('/404') && !page.endsWith('/archives/'),
    }),
  ],
  vite: {
    plugins: [
      {
        name: 'local-preview-trailing-slash',
        configurePreviewServer(server) {
          const handle = (req, _res, next) => {
            appendTrailingSlash(req);
            next();
          };
          const entry = { route: '', handle };
          const placeFirst = () => {
            const stack = server.middlewares.stack;
            const index = stack.indexOf(entry);
            if (index !== -1) stack.splice(index, 1);
            stack.unshift(entry);
          };
          placeFirst();
          return placeFirst;
        },
      },
    ],
  },
});
