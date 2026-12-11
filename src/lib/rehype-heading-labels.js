const headingText = (node) => {
  if (node.type === 'text') return node.value;
  if (node.type === 'element' && node.tagName === 'img') return node.properties.alt ?? '';
  return node.children?.map(headingText).join('') ?? '';
};

export default function rehypeHeadingLabels() {
  return (tree, file) => {
    const labels = [];
    const collect = (node) => {
      if (node.type === 'element' && /^h[1-6]$/.test(node.tagName)) {
        labels.push(headingText(node).replace(/[ \t\r\n]+/g, ' ').trim());
        return;
      }
      node.children?.forEach(collect);
    };

    collect(tree);
    file.data.astro.frontmatter.articleHeadingLabels = labels;
  };
}
