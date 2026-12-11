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
