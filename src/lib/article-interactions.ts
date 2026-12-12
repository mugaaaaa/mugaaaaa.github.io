const copyText = async (text: string) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.append(textarea);
  try {
    textarea.select();
    document.execCommand('copy');
  } finally {
    textarea.remove();
  }
};

export const enhanceArticleCode = (article: HTMLElement) => {
  const copyLabel = article.dataset.copyCodeLabel ?? 'Copy';
  const copiedLabel = article.dataset.copiedCodeLabel ?? 'Copied';

  article.querySelectorAll<HTMLPreElement>('pre').forEach((pre) => {
    if (pre.closest('[data-diagram]') || pre.querySelector('.copy-code-button')) return;

    const code = pre.querySelector('code');
    if (!code) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-code-button';
    button.textContent = copyLabel;
    button.setAttribute('aria-label', copyLabel);

    let resetLabel: number | undefined;
    button.addEventListener('click', async () => {
      await copyText(code.textContent ?? '');
      button.textContent = copiedLabel;
      button.dataset.copied = 'true';
      window.clearTimeout(resetLabel);
      resetLabel = window.setTimeout(() => {
        button.textContent = copyLabel;
        delete button.dataset.copied;
      }, 1200);
    });
    pre.append(button);
  });
};

const isEditableTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement
  && (target.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName));

export const handleVerticalKeyboardScroll = (event: KeyboardEvent) => {
  if (
    event.defaultPrevented
    || event.altKey
    || event.ctrlKey
    || event.metaKey
    || event.shiftKey
    || isEditableTarget(event.target)
    || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
  ) {
    return;
  }

  const container = document.querySelector('.vertical-page-main');
  if (!container) return;

  event.preventDefault();
  const step = Math.max(240, Math.round(container.clientWidth * 0.82));
  container.scrollBy({
    left: event.key === 'ArrowLeft' ? -step : step,
    behavior: 'smooth',
  });
};

export type PostLayout = 'standard' | 'vertical';

export const POST_LAYOUT_EVENT = 'post-layout-change';

// [selector, classes when vertical, classes when standard]
const postLayoutClasses: Array<[string, string[], string[]]> = [
  ['[data-post-layout-root]', ['vertical-post-root'], ['overflow-x-hidden']],
  ['[data-post-layout-main]', ['vertical-page-main'], []],
  ['[data-post-layout-shell]', ['vertical-page-shell'], []],
  ['[data-post-layout-article]', ['vertical-article-shell'], ['px-5', 'py-8', 'md:px-8', 'md:py-10']],
  ['[data-post-layout-prose]', ['prose-content-vertical-page'], []],
];

const isPostLayout = (value: unknown): value is PostLayout => value === 'standard' || value === 'vertical';

export const getPostLayout = (): PostLayout | null => {
  const value = document.querySelector<HTMLElement>('[data-post-layout-root]')?.dataset.postLayout;
  return isPostLayout(value) ? value : null;
};

export const setPostLayout = (layout: PostLayout) => {
  const root = document.querySelector<HTMLElement>('[data-post-layout-root]');
  if (!root || root.dataset.postLayout === layout) return;

  const vertical = layout === 'vertical';
  for (const [selector, verticalClasses, standardClasses] of postLayoutClasses) {
    document.querySelectorAll<HTMLElement>(selector).forEach((element) => {
      element.classList.remove(...(vertical ? standardClasses : verticalClasses));
      element.classList.add(...(vertical ? verticalClasses : standardClasses));
    });
  }

  root.dataset.postLayout = layout;
  document.querySelectorAll<HTMLButtonElement>('[data-post-layout-option]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.postLayoutOption === layout));
  });

  // Keep the reader at the start of the article body instead of a stale offset from the other layout.
  const main = document.querySelector<HTMLElement>('[data-post-layout-main]');
  if (main) {
    main.scrollLeft = 0;
    const mainTop = main.getBoundingClientRect().top + window.scrollY;
    if (window.scrollY > mainTop) window.scrollTo({ top: mainTop });
  }

  window.dispatchEvent(new CustomEvent<PostLayout>(POST_LAYOUT_EVENT, { detail: layout }));
};

export const handlePostLayoutToggle = (event: MouseEvent) => {
  const button = event.target instanceof Element
    ? event.target.closest<HTMLButtonElement>('[data-post-layout-option]')
    : null;
  const layout = button?.dataset.postLayoutOption;
  if (!isPostLayout(layout)) return;

  setPostLayout(layout);
};
