import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createMarkdownProcessor, parseFrontmatter } from '@astrojs/markdown-remark';
import config from '../../astro.config.mjs';

const processor = await createMarkdownProcessor(config.markdown);

test('block math in a quote preserves the paragraph that follows the formula', async () => {
  const { code } = await processor.render(String.raw`> $$
> \begin{aligned}
> a &= b \\
> &= c
> \end{aligned}
> $$
>
> Proof continues here.
`);

  assert.match(code, /class="katex-display"/);
  assert.match(code, /<p>Proof continues here\.<\/p>/);
  assert.doesNotMatch(code, /katex-error/);
});

test('canonical math renders inside lists, tables and paragraphs', async () => {
  const { code } = await processor.render(`Inline $a$ and **$b$**.

- Item with $c$
  $$
  x = y
  $$

| Symbol | Meaning |
| --- | --- |
| $d$ | Example |
`);

  assert.match(code, /<strong><span class="katex">/);
  assert.match(code, /<li>[\s\S]*?<span class="katex-display">[\s\S]*?<\/li>/);
  assert.match(code, /<td><span class="katex">/);
  assert.equal([...code.matchAll(/<annotation encoding="application\/x-tex">/g)].length, 5);
});

test('math leaves currency, prose punctuation, URLs and literal code intact', async () => {
  const { code } = await processor.render([
    String.raw`"Quoted" ... $a$ costs \$5 and \$10. <https://example.com/(x)>`,
    '',
    'Inline code `\\(code\\)`.',
    '',
    String.raw`    \(indented\)`,
    '',
    '````text',
    '```',
    String.raw`\[fenced\]`,
    '````',
  ].join('\n'));

  assert.match(code, /“Quoted” …/);
  assert.match(code, /costs \$5 and \$10/);
  assert.match(code, /href="https:\/\/example\.com\/\(x\)"/);
  assert.match(code, /<code>\\\(code\\\)<\/code>/);
  assert.match(code, /\\\(indented\\\)/);
  assert.match(code, /\\\[fenced\\\]/);
  assert.equal([...code.matchAll(/<annotation encoding="application\/x-tex">/g)].length, 1);
});

test('stochastic process article renders its proof and subsequent prose', async () => {
  const file = new URL('../content/posts/stochastic-process/review-for-stochastic-process.md', import.meta.url);
  const { content, frontmatter } = parseFrontmatter(await readFile(file, 'utf8'));
  const { code } = await processor.render(content, { frontmatter, fileURL: file });

  assert.doesNotMatch(code, /katex-error/);
  assert.match(code, /<p>where<\/p>/);
  assert.match(code, /<h2[^>]*>三、Poisson 过程<\/h2>/);
});
