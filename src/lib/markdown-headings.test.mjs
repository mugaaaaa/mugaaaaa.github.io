import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createMarkdownProcessor, parseFrontmatter } from '@astrojs/markdown-remark';
import config from '../../astro.config.mjs';

const processor = await createMarkdownProcessor(config.markdown);

test('heading labels use the TeX source once and retain their order', async () => {
  const { code, metadata } = await processor.render([
    '# Introduction',
    '',
    String.raw`## **Transition** $M = (S, \to, L)$`,
    '',
    '## `code`',
  ].join('\n'));

  assert.deepEqual(metadata.frontmatter.articleHeadingLabels, [
    'Introduction',
    String.raw`Transition M = (S, \to, L)`,
    'code',
  ]);
  assert.match(code, /<h2 id="[^"]+"><strong>Transition<\/strong> <span class="katex">/);
});

test('the temporal logic title keeps its published anchor', async () => {
  const file = new URL('../content/posts/mathematical-logic/3-temp-logic.md', import.meta.url);
  const { content, frontmatter } = parseFrontmatter(await readFile(file, 'utf8'));
  const { code, metadata } = await processor.render(content, { frontmatter, fileURL: file });
  const anchor = '三迁移系统-mslm--s-to-lmsl';
  const index = metadata.headings.findIndex(({ slug }) => slug === anchor);

  assert.ok(index >= 0);
  assert.equal(
    metadata.frontmatter.articleHeadingLabels[index],
    String.raw`三、迁移系统 M = (S, \to, L)`,
  );
  assert.ok(code.includes(`id="${anchor}"`));
});
