import assert from 'node:assert/strict';
import test from 'node:test';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import config from '../../astro.config.mjs';

const processor = await createMarkdownProcessor(config.markdown);

test('diagram fences retain their type and escaped source through the Markdown pipeline', async () => {
  const { code } = await processor.render([
    '```mermaid',
    'flowchart LR',
    '  A["<b>Alpha</b> & Beta"] --> B',
    '```',
    '',
    '> ```dot',
    '> digraph { A -> B }',
    '> ```',
    '',
    '```graphviz',
    'digraph { B -> C }',
    '```',
    '',
    '```javascript',
    'const value = 1;',
    '```',
  ].join('\n'));

  assert.match(code, /data-diagram="mermaid"><pre><code>flowchart LR\n  A\["&#x3C;b>Alpha&#x3C;\/b> &#x26; Beta"\] --> B<\/code><\/pre>/);
  assert.match(code, /<blockquote>\s*<div class="graphviz-diagram" data-diagram="graphviz"><pre><code>digraph \{ A -> B \}<\/code><\/pre>/);
  assert.match(code, /data-diagram="graphviz"><pre><code>digraph \{ B -> C \}<\/code><\/pre>/);
  assert.match(code, /data-language="javascript"/);
  assert.doesNotMatch(code, /data-language="plaintext"/);
});
