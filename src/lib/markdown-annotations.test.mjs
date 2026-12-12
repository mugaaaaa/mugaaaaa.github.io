import assert from 'node:assert/strict';
import test from 'node:test';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import config from '../../astro.config.mjs';

const processor = await createMarkdownProcessor(config.markdown);

test('Ruby source is highlighted and the explicit annotation fence emits native ruby markup', async () => {
  const { code } = await processor.render([
    '```ruby',
    'puts "hello"',
    '```',
    '',
    '```ruby-annotation',
    '春(はる) &# 秋(あき)',
    '```',
  ].join('\n'));

  assert.match(code, /data-language="ruby"><code>/);
  assert.match(code, /<div class="ruby-source">\s*<p><ruby>春<rt>はる<\/rt><\/ruby> &#x26;# <ruby>秋<rt>あき<\/rt><\/ruby><\/p>/);
});

test('kanbun annotations and malformed text are visible in static HTML', async () => {
  const { code } = await processor.render([
    '```kanbun',
    '‘所―[三]以’(ゆゑん)習フ[レ]猶ホ‹ごと›«キ»[二]。',
    '',
    '[返] & < 事(未閉',
    '```',
  ].join('\n'));

  assert.match(code, /kanbun-base">所<\/span><span class="kanbun-kaeri"><span class="kanbun-kaeri-char">三/);
  assert.match(code, /kanbun-word-middle-furigana">ゆゑん<\/span>/);
  assert.match(code, /kanbun-base">習<\/span><span class="kanbun-right"><span class="kanbun-okuri">フ<\/span><\/span><span class="kanbun-kaeri"><span class="kanbun-kaeri-char">レ/);
  assert.match(code, /kanbun-saidoku-furigana">ごと<\/span><span class="kanbun-saidoku-okuri">キ<\/span>/);
  const text = code.replace(/<[^>]+>/g, '');
  assert.match(text, /\[返\]&#x26;&#x3C;事\(未閉/);
});
