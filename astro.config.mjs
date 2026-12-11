import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import rehypeKatex from 'rehype-katex';
import rehypeHeadingLabels from './src/lib/rehype-heading-labels.js';
import remarkMath from 'remark-math';
import remarkDiagrams from './src/lib/remark-diagrams.js';
import remarkKanbun from './src/lib/remark-kanbun.js';
import remarkRuby from './src/lib/remark-ruby.js';

export default defineConfig({
  integrations: [react()],
  markdown: {
    remarkPlugins: [remarkMath, remarkRuby, remarkKanbun, remarkDiagrams],
    rehypePlugins: [rehypeHeadingLabels, rehypeKatex],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
