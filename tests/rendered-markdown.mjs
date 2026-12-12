import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const post = (slug) => readFile(new URL(`../dist/posts/${slug}/index.html`, import.meta.url), 'utf8');

test('the production stochastic-process page renders proofs and subsequent paragraphs', async () => {
  const html = await post('stochastic-process/review-for-stochastic-process');
  assert.match(html, /class="katex-display"/);
  assert.match(html, /<p>where<\/p>/);
  assert.match(html, /下略，用 Pólya 推到一致收敛/);
  assert.doesNotMatch(html, /class="katex-error"/);
});

test('production math and code retain their literal text and published heading links', async () => {
  const [sample, logic] = await Promise.all([
    post('formula-code-rendering-test'),
    post('mathematical-logic/3-temp-logic'),
  ]);
  assert.match(sample, /\$5 买苹果，又花了 \$10 买梨/);
  assert.match(sample, /<code>\\\(x\\\)<\/code>/);

  const anchor = '三迁移系统-mslm--s-to-lmsl';
  assert.ok(logic.includes(`id="${anchor}"`));
  assert.match(logic, /href="#三迁移系统-mslm--s-to-lmsl"[^>]*>三、迁移系统 M = \(S, \\to, L\)<\/a>/);
});

test('production pages include diagram fallback source and static annotations', async () => {
  const [ring, vertical] = await Promise.all([
    post('modern-algebra/ring-basic'),
    post('pure-vertical-writing-test'),
  ]);
  assert.match(ring, /data-diagram="mermaid"><pre><code>graph TD/);
  assert.match(vertical, /<ruby>色<rt>いろ<\/rt><\/ruby>/);
  assert.match(vertical, /<div class="kanbun kanbun-source" lang="ja"><p><span class="kanbun-unit/);
  assert.match(vertical, /kanbun-saidoku-furigana">ごと<\/span>/);
});
