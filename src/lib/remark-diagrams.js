import { escapeHtml } from './escape-html.js';

const diagramTypes = new Map([
  ['mermaid', 'mermaid'],
  ['dot', 'graphviz'],
  ['graphviz', 'graphviz'],
]);

const transformDiagramBlocks = (node) => {
  if (!Array.isArray(node.children)) return;

  node.children = node.children.map((child) => {
    const type = child.type === 'code' && diagramTypes.get(child.lang);
    if (type) {
      return {
        type: 'html',
        value: `<div class="${type}-diagram" data-diagram="${type}"><pre><code>${escapeHtml(child.value)}</code></pre></div>`,
      };
    }

    transformDiagramBlocks(child);
    return child;
  });
};

export default function remarkDiagrams() {
  return transformDiagramBlocks;
}
