// A markup tokenizer for the classifiers (audit §306): the elements of a template
// and their attributes, with comments, raw-text elements and expressions skipped.
//
// It is not an HTML parser and builds no tree. What the classifiers ask of markup
// is which attributes an element carries — `on:click`, `*ngFor`, `runes={false}` —
// and the one thing that must not happen is reading an attribute out of a comment,
// out of text the page shows or out of another attribute's value. So it reads
// tags and their attributes, and skips everything else as a whole: comments,
// <script> and <style> contents, and the expression syntax of each mode — Svelte's
// {…} blocks, Vue's and Angular's {{ … }} interpolations — so that a `<` or a `>`
// inside an expression is never read as a tag.
//
//   mode 'html'    an Angular template, or an HTML file
//   mode 'vue'     the content of a Vue <template> block
//   mode 'svelte'  a Svelte component with its <script> and <style> blanked

const NAME_START = /[A-Za-z]/;

/** The index just past the brace that closes the one at i, reading strings,
 *  template literals and their substitutions on the way. */
export function skipBraces(text, i) {
  let depth = 0;
  for (; i < text.length; i += 1) {
    const c = text[i];
    if (c === '{') depth += 1;
    else if (c === '}') { depth -= 1; if (depth === 0) return i + 1; }
    else if (c === '"' || c === "'") i = skipQuoted(text, i);
    else if (c === '`') i = skipTemplate(text, i);
  }
  return text.length;
}

function skipQuoted(text, i) {
  const q = text[i];
  for (i += 1; i < text.length; i += 1) {
    if (text[i] === '\\') i += 1;
    else if (text[i] === q || text[i] === '\n') return i;
  }
  return text.length;
}

function skipTemplate(text, i) {
  for (i += 1; i < text.length; i += 1) {
    if (text[i] === '\\') i += 1;
    else if (text[i] === '`') return i;
    else if (text[i] === '$' && text[i + 1] === '{') i = skipBraces(text, i + 1) - 1;
  }
  return text.length;
}

/** The elements of a markup text: { name, at, attrs: [{ name, value, at }] }. */
export function tokenize(text, mode = 'html') {
  const out = [];
  let i = 0;
  while (i < text.length) {
    if (text.startsWith('<!--', i)) {
      const end = text.indexOf('-->', i + 4);
      i = end < 0 ? text.length : end + 3;
      continue;
    }
    if ((mode === 'vue' || mode === 'html') && text.startsWith('{{', i)) {
      const end = text.indexOf('}}', i + 2);
      i = end < 0 ? text.length : end + 2;
      continue;
    }
    if (mode === 'svelte' && text[i] === '{') { i = skipBraces(text, i); continue; }
    if (text[i] === '<' && text[i + 1] === '/') {
      const end = text.indexOf('>', i);
      i = end < 0 ? text.length : end + 1;
      continue;
    }
    if (text[i] === '<' && NAME_START.test(text[i + 1] ?? '')) {
      const el = readTag(text, i, mode);
      out.push(el.element);
      i = el.next;
      const name = el.element.name.toLowerCase();
      if (!el.selfClosing && (name === 'script' || name === 'style')) {
        const close = text.toLowerCase().indexOf(`</${name}`, i);
        i = close < 0 ? text.length : close;
      }
      continue;
    }
    i += 1;
  }
  return out;
}

function readTag(text, start, mode) {
  let i = start + 1;
  let name = '';
  while (i < text.length && !/[\s/>]/.test(text[i])) name += text[i++];
  const attrs = [];
  for (;;) {
    while (i < text.length && /\s/.test(text[i])) i += 1;
    if (i >= text.length) return { element: { name, at: start, attrs }, next: i, selfClosing: false };
    if (text[i] === '>') return { element: { name, at: start, attrs }, next: i + 1, selfClosing: false };
    if (text[i] === '/' && text[i + 1] === '>') return { element: { name, at: start, attrs }, next: i + 2, selfClosing: true };
    if (text[i] === '/') { i += 1; continue; }
    if (mode === 'svelte' && text[i] === '{') { i = skipBraces(text, i); continue; }
    const at = i;
    let attr = '';
    while (i < text.length && !/[\s=>]/.test(text[i]) && !(text[i] === '/' && text[i + 1] === '>')) attr += text[i++];
    if (!attr) { i += 1; continue; } // a stray '=' or the like: no name to read, step past it
    let j = i;
    while (j < text.length && /\s/.test(text[j])) j += 1;
    let value = null;
    if (text[j] === '=') {
      j += 1;
      while (j < text.length && /\s/.test(text[j])) j += 1;
      if (text[j] === '"' || text[j] === "'") {
        const end = text.indexOf(text[j], j + 1);
        value = text.slice(j + 1, end < 0 ? text.length : end);
        j = end < 0 ? text.length : end + 1;
      } else if (mode === 'svelte' && text[j] === '{') {
        const end = skipBraces(text, j);
        value = text.slice(j, end);
        j = end;
      } else {
        let v = '';
        while (j < text.length && !/[\s>]/.test(text[j])) v += text[j++];
        value = v;
      }
      i = j;
    }
    attrs.push({ name: attr, value, at });
  }
}
