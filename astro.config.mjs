// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import remarkGfm from 'remark-gfm';
import rehypePrettyCode from 'rehype-pretty-code';
import { remarkCodeMeta } from './src/lib/remark-code-meta.ts';
import { rehypeGlossary } from './src/lib/rehype-glossary.ts';
import { CONFIG } from './src/data/config.ts';
import { liveCopyIntegration, liveCopyPlugin } from './plugins/live-copy.mjs';
import { fileURLToPath } from 'node:url';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

/** @type {import('rehype-pretty-code').Options} */
const prettyCodeOptions = {
  theme: {
    light: 'github-light',
    dark: 'github-dark',
  },
  keepBackground: false,
};

// https://astro.build/config
export default defineConfig({
  site: CONFIG.site.url,
  output: 'static',

  vite: {
    plugins: [
      tailwindcss(),
      liveCopyPlugin(rootDir),
      {
        name: 'local-comments-api',
        apply: 'serve',
        async configureServer(server) {
          const { localApi } = await import('./scripts/local-api.mjs');
          const api = localApi({ admin: true });
          server.middlewares.use((req, res, next) => (req.url?.startsWith('/api/') ? api(req, res) : next()));
        },
      },
    ],
  },

  integrations: [
    react(),
    mdx({
      remarkPlugins: [remarkGfm, remarkCodeMeta],
      rehypePlugins: [[rehypePrettyCode, prettyCodeOptions], rehypeGlossary],
      syntaxHighlight: false,
    }),
    sitemap({ filter: (page) => !/\/comments\/?$/.test(page) }),
    liveCopyIntegration(rootDir),
  ],

  markdown: {
    syntaxHighlight: false,
    remarkPlugins: [remarkGfm, remarkCodeMeta],
    rehypePlugins: [[rehypePrettyCode, prettyCodeOptions], rehypeGlossary],
  },
});
