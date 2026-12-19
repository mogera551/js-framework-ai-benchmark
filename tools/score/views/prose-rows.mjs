// §7.5's unpriced scaffold prose row (L844): per framework, the comment and
// string-literal prose in the frozen scaffold's code files, and the whole token
// count of the files §3.6's freeze-time check classifies as build-consumed
// documentation — two figures and their total, counted with the registered
// tokenizer (tokenizer_id).
//
// WHAT COUNTS AS PROSE (the user's decision of 2026-12-13): every comment, and every
// string literal that holds whitespace. Script text is read with the TypeScript
// scanner (the files the formatting scanner reads, and the script blocks of .vue and
// .svelte); markup and style text by its comment syntax; ignore-style files by their
// # comments. The files are the frozen scaffold's, not a task's starting tree: the
// scaffold the mode records (corpus/gate3-0.9/) name by digest, which
// tools/score/lib/scaffolds.mjs finds in tools/scaffolds/<fw> or in the release's
// copy under corpus/scaffolds-0.9/ (audit §305). The documentation §3.6 removes is
// not code and is not read here.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { FRAMEWORKS } from './common.mjs';
import { frozenScaffold } from '../lib/scaffolds.mjs';
import { countTokens } from '../../tokenizer.mjs';

const require = createRequire(import.meta.url);
const ts = require('typescript');

const SCRIPT = /\.(ts|tsx|js|jsx|mjs|cjs|mts|cts|json)$/;
const WS = /\s/;

/** Comments and whitespace-holding string literals in a script text. */
export function scriptProse(text, jsx = false) {
  const scanner = ts.createScanner(ts.ScriptTarget.Latest, false, jsx ? ts.LanguageVariant.JSX : ts.LanguageVariant.Standard, text);
  const comments = [];
  const strings = [];
  for (let k = scanner.scan(); k !== ts.SyntaxKind.EndOfFileToken; k = scanner.scan()) {
    if (k === ts.SyntaxKind.SingleLineCommentTrivia || k === ts.SyntaxKind.MultiLineCommentTrivia) comments.push(scanner.getTokenText());
    else if (k === ts.SyntaxKind.StringLiteral || k === ts.SyntaxKind.NoSubstitutionTemplateLiteral || k === ts.SyntaxKind.TemplateHead) {
      const v = scanner.getTokenValue();
      if (WS.test(v)) strings.push(v);
    }
  }
  return { comments, strings };
}

const markupComments = (text) => [...text.matchAll(/<!--([\s\S]*?)-->/g)].map((m) => m[0]);
const styleComments = (text) => [...text.matchAll(/\/\*([\s\S]*?)\*\//g)].map((m) => m[0]);
const hashComments = (text) => text.split(/\r?\n/).filter((l) => /^\s*#/.test(l));

export function fileProse(path, text) {
  const name = path.split('/').pop();
  if (SCRIPT.test(name)) return scriptProse(text, /\.(tsx|jsx)$/.test(name));
  if (/\.(vue|svelte)$/.test(name)) {
    const out = { comments: [], strings: [] };
    const blocks = [...text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)];
    for (const b of blocks) { const p = scriptProse(b[1]); out.comments.push(...p.comments); out.strings.push(...p.strings); }
    const rest = blocks.reduce((t, b) => t.replace(b[0], ''), text);
    out.comments.push(...markupComments(rest), ...styleComments(rest.replace(/<!--[\s\S]*?-->/g, '')));
    return out;
  }
  if (/\.(html|svg)$/.test(name)) return { comments: markupComments(text), strings: [] };
  if (/\.css$/.test(name)) return { comments: styleComments(text), strings: [] };
  if (['_gitignore', '.gitignore', '.npmrc', '.editorconfig', '_npmrc'].includes(name)) return { comments: hashComments(text), strings: [] };
  return null;
}

function walk(dir, rel = '', out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) walk(join(dir, e.name), p, out); else out.push(p);
  }
  return out;
}

export function unpricedProse(runs, { root, contextRow }) {
  const out = {};
  for (const fw of FRAMEWORKS) {
    // §3.6's classification of the scaffold's files, off the frozen mode records.
    const recs = readdirSync(join(root, 'corpus', 'gate3-0.9')).filter((f) => f.startsWith(`${fw}.`)).map((f) => JSON.parse(readFileSync(join(root, 'corpus', 'gate3-0.9', f), 'utf8')));
    if (!recs.length) continue;
    // The scaffold is the one those records were measured on, by its digest —
    // not tools/scaffolds/<fw> as it stands today, which 1.1 rebuilt at angular
    // (audit §302, §305).
    const digests = [...new Set(recs.map((r) => r.scaffold?.digest))];
    if (digests.length !== 1 || !digests[0]) throw new Error(`the ${fw} mode records name ${digests.length} scaffold digests (${digests.join(', ')}), and the frozen mode is one scaffold`);
    const dir = frozenScaffold(root, fw, digests[0]);
    const documentation = new Set(recs.flatMap((r) => r.classification.documentation ?? []));
    const buildConsumed = [...new Set(recs.flatMap((r) => r.classification.build_consumed_documentation ?? []))];
    let comments = 0; let strings = 0; const unread = []; let files = 0;
    let lockStrings = 0;
    for (const p of walk(dir)) {
      if (documentation.has(p) || documentation.has(p.replace(/^_/, '.'))) continue;
      const buf = readFileSync(join(dir, p));
      if (buf.includes(0) || buf.toString('utf8').includes('�')) continue; // binary
      const prose = fileProse(p, buf.toString('utf8'));
      if (!prose) { unread.push(p); continue; }
      files += 1;
      // The lockfile's whitespace-holding strings are version ranges, not prose: the rule is
      // applied to it as to every file, and its count is published in a column of its own.
      if (p.split('/').pop() === 'package-lock.json') { lockStrings += prose.strings.reduce((s, c) => s + countTokens(c), 0); continue; }
      comments += prose.comments.reduce((s, c) => s + countTokens(c), 0);
      strings += prose.strings.reduce((s, c) => s + countTokens(c), 0);
    }
    const consumedTokens = buildConsumed.reduce((s, p) => s + (existsSync(join(dir, p)) ? countTokens(readFileSync(join(dir, p), 'utf8')) : 0), 0);
    out[fw] = {
      code_file_prose_tokens: { comments, string_literals: strings, total: comments + strings, files_read: files, files_with_no_reading: unread },
      lockfile_whitespace_strings_tokens: { tokens: lockStrings, note: 'package-lock.json\'s strings holding whitespace — version ranges such as "^20.19.0 || >=22.12.0" — counted by the same rule and kept out of the prose total' },
      build_consumed_documentation_tokens: { files: buildConsumed, tokens: consumedTokens },
      total: comments + strings + consumedTokens,
      beside_doc_open_c2: contextRow?.frameworks?.[fw]?.c2 ?? null,
    };
  }
  return {
    row: 'Unpriced scaffold prose', line: 844,
    grain: 'per framework: the code files\' prose and the build-consumed documentation as two figures and their total, in the registered tokenizer\'s tokens, beside the C2 doc.open token total K prices',
    readings: [
      'prose is every comment and every string literal holding whitespace (the user\'s decision of 2026-12-13); template literals are read at their head, the scanner not re-scanning a template\'s middle and tail',
      'the lockfile (package-lock.json) is read by the same rule, and its whitespace-holding strings, which are version ranges, are published in their own column and kept out of the prose total',
      'the files are the frozen scaffold\'s; §3.6\'s documentation (README.md and the like) is not code and is not read; the build-consumed class is read off the frozen mode records (corpus/gate3-0.9/), where it is empty at every framework',
    ],
    frameworks: out,
  };
}
export { statSync as _statSync };
