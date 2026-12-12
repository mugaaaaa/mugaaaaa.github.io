import { renderKanbunParagraph } from './kanbun.js';

const transformKanbunCodeBlocks = (node) => {
  if (!node || !Array.isArray(node.children)) {
    return;
  }

  node.children = node.children.map((child) => {
    if (child.type === 'code' && child.lang === 'kanbun') {
      const body = child.value
        .split(/\n\s*\n/)
        .filter((paragraph) => paragraph.trim())
        .map((paragraph) => `<p>${renderKanbunParagraph(paragraph)}</p>`)
        .join('');
      return {
        type: 'html',
        value: `<div class="kanbun kanbun-source" lang="ja">${body}</div>`,
      };
    }

    transformKanbunCodeBlocks(child);
    return child;
  });
};

export default function remarkKanbun() {
  return (tree) => {
    transformKanbunCodeBlocks(tree);
  };
}
