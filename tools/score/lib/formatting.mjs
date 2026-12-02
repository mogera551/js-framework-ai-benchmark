// The formatting-only property of a reported hunk (§6.4's diff_id row, the second
// property of the same instrument). §2.2's evidential test reads it: a hunk that
// is formatting-only is not evidence.
//
// WHAT IT IS. A hunk is formatting-only exactly where its two sides agree as
// sequences of lines once every whitespace character OUTSIDE a quoted region is
// deleted within each line and the lines that deletion leaves empty are dropped —
// a line that intersects a quoted region's extent is kept even where it is empty.
// The whitespace class is Unicode White_Space=Yes with U+200B, U+FEFF and U+00AD;
// the read encoding is UTF-8. A quoted region is a string literal, a template
// literal or a JSX text node; the scanner below returns their EXTENTS and decides
// nothing else. The file types are those the version's tasks ship; a hunk on a file
// of another type has no verdict and witnesses nothing (the row's (iii)), and a
// non-text difference (a binary asset added, removed or replaced) is never
// formatting-only.
//
// THE FILE TYPES AND THEIR SCANNERS. The JavaScript family (.ts .tsx .js .jsx .mjs
// .cjs .mts .cts) and the script blocks of .vue and .svelte are read with the
// TypeScript parser: string literals, template literal parts and JSX text. .json
// holds string literals alone. The other text types the tasks ship (.md .txt .css
// .html .svg, files without an extension and the dotfiles npmrc and editorconfig)
// have no quoted region this scanner knows, so whitespace is deleted throughout.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');

/** §6.4's whitespace class: Unicode White_Space=Yes plus U+200B, U+FEFF, U+00AD. */
const BS = String.fromCharCode(92);
const WS_EXTRA = String.fromCharCode(0x200b, 0xfeff, 0x00ad);
export const WS = new RegExp(`[${BS}p{White_Space}${WS_EXTRA}]`, 'u');

/** Whether a file's extension is a type the scanner reads; null for the rest. */
export function scannerFor(path) {
  const name = path.split('/').pop();
  const dot = name.lastIndexOf('.');
  const ext = dot > 0 ? name.slice(dot).toLowerCase() : '';
  if (/^\.(ts|tsx|js|jsx|mjs|cjs|mts|cts)$/.test(ext)) return { kind: 'js', script: ext };
  if (ext === '.vue' || ext === '.svelte') return { kind: 'sfc' };
  if (ext === '.json') return { kind: 'json' };
  if (['.md', '.txt', '.css', '.html', '.svg', ''].includes(ext) || name === '.npmrc' || name === '.editorconfig' || name === '.gitignore' || name === '.env') return { kind: 'text' };
  return null;
}

const SCRIPT_KIND = {
  '.ts': ts.ScriptKind.TS, '.mts': ts.ScriptKind.TS, '.cts': ts.ScriptKind.TS,
  '.tsx': ts.ScriptKind.TSX, '.js': ts.ScriptKind.JS, '.mjs': ts.ScriptKind.JS, '.cjs': ts.ScriptKind.JS, '.jsx': ts.ScriptKind.JSX,
};

/** The TypeScript extents of one script text: [start, end) pairs over it. A
 *  .ts file is parsed as TS, not TSX: a type parameter list <T>( is not JSX. */
function tsExtents(text, ext = '.ts') {
  const sf = ts.createSourceFile(`x${ext}`, text, ts.ScriptTarget.ESNext, true, SCRIPT_KIND[ext] ?? ts.ScriptKind.TS);
  const out = [];
  const visit = (n) => {
    switch (n.kind) {
      case ts.SyntaxKind.StringLiteral:
      case ts.SyntaxKind.NoSubstitutionTemplateLiteral:
        out.push([n.getStart(sf, false), n.end]);
        break;
      case ts.SyntaxKind.TemplateHead:
      case ts.SyntaxKind.TemplateMiddle:
      case ts.SyntaxKind.TemplateTail:
        out.push([n.getStart(sf, false), n.end]);
        break;
      case ts.SyntaxKind.JsxText:
        out.push([n.pos, n.end]);
        break;
      default: break;
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
}

/** JSON string extents, by a scan: "…" with backslash escapes. */
function jsonExtents(text) {
  const out = [];
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] !== '"') continue;
    const start = i;
    i += 1;
    while (i < text.length && text[i] !== '"') { if (text[i] === '\\') i += 1; i += 1; }
    out.push([start, Math.min(i + 1, text.length)]);
  }
  return out;
}

/** The script blocks of an SFC, with their offset in the file. */
function scriptBlocks(text) {
  const out = [];
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(text))) {
    const lang = /lang\s*=\s*["'](\w+)["']/.exec(m[1])?.[1] ?? 'js';
    const ext = { ts: '.ts', tsx: '.tsx', jsx: '.jsx' }[lang] ?? '.js';
    out.push({ offset: m.index + m[0].indexOf('>') + 1, text: m[2], ext });
  }
  return out;
}

/** The quoted-region extents of a text of this file, as sorted [start, end)
 *  pairs; null where the file type is outside the registered list. */
export function quotedExtents(path, text) {
  const s = scannerFor(path);
  if (!s) return null;
  let out = [];
  if (s.kind === 'js') out = tsExtents(text, s.script);
  else if (s.kind === 'sfc') {
    for (const b of scriptBlocks(text)) for (const [a, e] of tsExtents(b.text, b.ext)) out.push([a + b.offset, e + b.offset]);
  } else if (s.kind === 'json') out = jsonExtents(text);
  return out.sort((x, y) => x[0] - y[0]);
}

/** A text's lines with the offset of each (LF or CRLF, terminators not content). */
export function linesWithOffsets(text) {
  const out = [];
  let pos = 0;
  const re = /\r?\n/g;
  let m;
  while ((m = re.exec(text))) { out.push({ text: text.slice(pos, m.index), from: pos, to: m.index }); pos = m.index + m[0].length; }
  if (pos < text.length) out.push({ text: text.slice(pos), from: pos, to: text.length });
  return out;
}

/** A binary text: holds NUL, or bytes that are not UTF-8 (the read encoding). */
export function isBinary(buffer) {
  if (buffer.includes(0)) return true;
  return buffer.toString('utf8').includes('�');
}

/**
 * The normalized line of a side: whitespace outside the quoted extents deleted.
 * `line` is { text, from, to } (absolute offsets into the file); `extents` the
 * file's, or null for an unregistered type.
 * Returns { text, kept } — kept lines are counted even where empty.
 */
export function normalizedLine(line, extents) {
  const hits = extents.filter(([a, e]) => a < line.to && e > line.from);
  // The quoted characters of this line: whitespace survives there.
  const quoted = (i) => hits.some(([a, e]) => i >= a && i < e);
  let out = '';
  for (let i = 0; i < line.text.length; i += 1) {
    const ch = line.text[i];
    if (quoted(line.from + i)) { out += ch; continue; }
    if (!WS.test(ch)) out += ch;
  }
  return { text: out, kept: hits.length > 0 };
}

/**
 * Whether a hunk is formatting-only. `a` and `b` are the two sides' lines (from
 * linesWithOffsets), each cut to the hunk; `aExt` and `bExt` the files' extents.
 * null where the type has no scanner: the hunk has no verdict and witnesses
 * nothing.
 */
export function isFormattingOnly(aLines, aExt, bLines, bExt) {
  if (aExt === null || bExt === null) return null;
  const seq = (lines, ext) => lines.map((l) => normalizedLine(l, ext))
    .filter((x) => x.text !== '' || x.kept).map((x) => x.text);
  const A = seq(aLines, aExt);
  const B = seq(bLines, bExt);
  return A.length === B.length && A.every((x, i) => x === B[i]);
}
