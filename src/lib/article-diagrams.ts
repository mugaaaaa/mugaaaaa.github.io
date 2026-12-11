type RenderDiagram = (container: HTMLElement, source: string) => void | Promise<void>;

let mermaidRenderCount = 0;

const createMermaidRenderer = async (): Promise<RenderDiagram> => {
  const { default: mermaid } = await import('mermaid');
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'default',
  });

  return async (container, source) => {
    await mermaid.parse(source);
    const id = `mermaid-diagram-${++mermaidRenderCount}`;
    const { svg, bindFunctions } = await mermaid.render(id, source);
    const template = document.createElement('template');
    template.innerHTML = svg;
    const diagram = template.content.querySelector('svg');
    const intrinsicWidth = diagram?.viewBox.baseVal.width;
    if (intrinsicWidth) diagram.setAttribute('width', String(intrinsicWidth));
    container.append(template.content);
    bindFunctions?.(container);
  };
};

const createGraphvizRenderer = async (): Promise<RenderDiagram> => {
  const { instance } = await import('@viz-js/viz');
  const viz = await instance();

  return (container, source) => {
    const svg = viz.renderSVGElement(source);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', svg.querySelector('title')?.textContent || 'Graphviz');
    container.append(svg);
  };
};

const renderers = {
  mermaid: createMermaidRenderer,
  graphviz: createGraphvizRenderer,
};

const showError = (block: HTMLElement, message: string, error: unknown) => {
  block.dataset.diagramState = 'error';
  const status = document.createElement('p');
  status.className = 'diagram-render-error';
  status.setAttribute('role', 'status');
  status.textContent = message;
  block.prepend(status);
  console.error(`Unable to render ${block.dataset.diagram} diagram.`, error);
};

export const enhanceArticleDiagrams = async (article: HTMLElement) => {
  const errorMessage = article.dataset.diagramErrorLabel ?? 'Unable to render diagram.';

  await Promise.all(Object.entries(renderers).map(async ([type, createRenderer]) => {
    const blocks = [...article.querySelectorAll<HTMLElement>(`[data-diagram="${type}"]:not([data-diagram-state])`)];
    if (blocks.length === 0) return;

    blocks.forEach((block) => { block.dataset.diagramState = 'pending'; });
    let render: RenderDiagram;
    try {
      render = await createRenderer();
    } catch (error) {
      blocks.forEach((block) => showError(block, errorMessage, error));
      return;
    }

    for (const block of blocks) {
      const fallback = block.querySelector(':scope > pre');
      const source = fallback?.querySelector('code')?.textContent ?? '';
      try {
        await render(block, source);
        fallback?.remove();
        block.dataset.diagramState = 'ready';
      } catch (error) {
        block.querySelector(':scope > svg')?.remove();
        showError(block, errorMessage, error);
      }
    }
  }));
};
