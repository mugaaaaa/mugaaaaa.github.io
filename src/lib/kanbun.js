import { escapeHtml } from './escape-html.js';

const isHan = (char) => /[\p{Script=Han}々〻]/u.test(char);
const isKana = (char) => /[\u3040-\u30ff\uff66-\uff9f]/u.test(char);
const brackets = new Map([
  ['(', [')', 'furigana']],
  ['{', ['}', 'okuri']],
  ['[', [']', 'kaeri']],
  ['‹', ['›', 'saidokuFurigana']],
  ['«', ['»', 'saidokuOkuri']],
]);
const quotes = new Map([['‘', '’'], ["'", "'"]]);

const readDelimited = (chars, start, closing) => {
  const end = chars.indexOf(closing, start + 1);
  if (end === -1) return null;
  return { value: chars.slice(start + 1, end).join(''), end };
};

const readAnnotations = (chars, start) => {
  const annotations = { furigana: '', okuri: '', kaeri: '', saidokuFurigana: '', saidokuOkuri: '' };
  let end = start;

  while (end + 1 < chars.length) {
    const next = chars[end + 1];
    if (isKana(next)) {
      annotations.okuri += next;
      end += 1;
      continue;
    }

    const bracket = brackets.get(next);
    if (!bracket) break;
    const [closing, field] = bracket;
    const annotation = readDelimited(chars, end + 1, closing);
    if (!annotation?.value) break;
    if (field !== 'okuri' && annotations[field]) break;
    annotations[field] += annotation.value;
    end = annotation.end;
  }

  return { annotations, end };
};

const parseWord = (value) => {
  const chars = Array.from(value);
  const parts = [];
  let lastBase;

  for (let index = 0; index < chars.length; index += 1) {
    const char = chars[index];
    if (char === '―' || char === '-') {
      parts.push({ type: 'connector' });
      continue;
    }

    const mark = char === '[' && readDelimited(chars, index, ']');
    if (mark) {
      if (mark.value && lastBase && !lastBase.kaeri) {
        lastBase.kaeri = mark.value;
      } else {
        parts.push({ type: 'text', value: chars.slice(index, mark.end + 1).join('') });
      }
      index = mark.end;
      continue;
    }

    if (isHan(char)) {
      lastBase = { type: 'unit', base: char, kaeri: '' };
      parts.push(lastBase);
    } else {
      parts.push({ type: 'text', value: char });
    }
  }

  return { parts, lastBase };
};

const parseKanbun = (source) => {
  const chars = Array.from(source.trim());
  const tokens = [];

  for (let index = 0; index < chars.length; index += 1) {
    const char = chars[index];
    if (/\s/u.test(char)) continue;

    if (isHan(char)) {
      const { annotations, end } = readAnnotations(chars, index);
      tokens.push({ type: 'unit', base: char, ...annotations });
      index = end;
      continue;
    }

    const closingQuote = quotes.get(char);
    const group = closingQuote && readDelimited(chars, index, closingQuote);
    if (group) {
      const word = parseWord(group.value);
      if (word.lastBase) {
        const { annotations, end } = readAnnotations(chars, group.end);
        tokens.push({ type: 'word', ...word, ...annotations });
        index = end;
      } else {
        tokens.push({ type: 'text', value: chars.slice(index, group.end + 1).join('') });
        index = group.end;
      }
      continue;
    }

    const bracket = brackets.get(char);
    const strayMark = bracket && readDelimited(chars, index, bracket[0]);
    if (strayMark) {
      tokens.push({ type: 'text', value: chars.slice(index, strayMark.end + 1).join('') });
      index = strayMark.end;
    } else {
      tokens.push({ type: 'text', value: char });
    }
  }

  return tokens;
};

const span = (className, html) => `<span class="${className}">${html}</span>`;
const mark = (name, value) => value ? span(`kanbun-${name}`, escapeHtml(value)) : '';

const renderUnit = ({ base, furigana, okuri, kaeri, saidokuFurigana, saidokuOkuri, wordFurigana = false }) => {
  const className = [
    'kanbun-unit',
    furigana && 'has-furigana',
    okuri && 'has-okuri',
    kaeri && 'has-kaeri',
    (saidokuFurigana || saidokuOkuri) && 'has-saidoku',
    saidokuOkuri && 'has-saidoku-okuri',
    wordFurigana && 'has-word-furigana',
  ].filter(Boolean).join(' ');
  const marks = [span('kanbun-base', escapeHtml(base))];

  // Furigana and okurigana share the right-hand side as one vertical run, so a long
  // reading pushes the next character down instead of overlapping its annotations.
  if (furigana || okuri) {
    marks.push(span('kanbun-right', mark('furigana', furigana) + mark('okuri', okuri)));
  }
  if (kaeri) {
    // 一's ink sits mid-box, so a compound like 一レ needs a deeper overlap to join up.
    const kaeriChar = (char) => span(char === '一' ? 'kanbun-kaeri-char is-ichi' : 'kanbun-kaeri-char', escapeHtml(char));
    marks.push(span('kanbun-kaeri', Array.from(kaeri, kaeriChar).join('')));
  }
  if (saidokuFurigana || saidokuOkuri) {
    const saidoku = mark('saidoku-furigana', saidokuFurigana) + mark('saidoku-okuri', saidokuOkuri);
    marks.push(span('kanbun-saidoku', saidoku));
  }

  return span(className, marks.join(''));
};

const renderMiddleNote = (furigana, connector) => {
  const className = [
    'kanbun-word-middle',
    furigana && 'has-word-furigana',
    connector && 'has-word-connector',
  ].filter(Boolean).join(' ');
  const line = connector ? span('kanbun-word-middle-connector', '') : '';
  return `<span class="${className}" aria-hidden="true">${line}${mark('word-middle-furigana', furigana)}</span>`;
};

const renderWord = ({ parts, lastBase, furigana, okuri, kaeri, saidokuFurigana, saidokuOkuri }) => {
  const connector = parts.find((part) => part.type === 'connector');
  const noteAt = connector ?? parts.find((part) => part.type === 'unit');

  return parts.map((part) => {
    if (part.type === 'connector') return renderMiddleNote(part === noteAt ? furigana : '', true);
    if (part.type === 'text') return mark('punctuation', part.value);

    const isLast = part === lastBase;
    const unit = renderUnit({
      base: part.base,
      kaeri: part.kaeri + (isLast ? kaeri : ''),
      okuri: isLast ? okuri : '',
      saidokuFurigana: isLast ? saidokuFurigana : '',
      saidokuOkuri: isLast ? saidokuOkuri : '',
      wordFurigana: isLast && Boolean(furigana),
    });
    return !connector && part === noteAt && furigana ? unit + renderMiddleNote(furigana, false) : unit;
  }).join('');
};

export const renderKanbunParagraph = (source) => parseKanbun(source).map((token) => {
  if (token.type === 'word') return renderWord(token);
  if (token.type === 'unit') return renderUnit(token);
  return mark('punctuation', token.value);
}).join('');
