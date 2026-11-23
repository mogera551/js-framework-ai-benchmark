#!/usr/bin/env node
// §5.2-D's equivalence judge: AST normalization plus reference-implementation
// matching.
//
//   node tools/judge.mjs <candidate.ts> <reference.ts> [--why]
//
// §5.2-D: "Equivalence judgment uses AST normalization + reference-implementation
// matching. The judge is a measurement instrument for the reference equivalence
// class (§0.3), not its definition, and is valid only if it passes a conformance
// test ... false-negative rate ≤ θ_D on known-equivalent pairs ... and
// false-positive rate ≤ θ'_D on known-inequivalent pairs."
//
// WHAT IT NORMALIZES, AND WHY THOSE FOUR. §0.3 puts the equivalence class on the
// task's DECLARED transformation classes, and every pool task in this repository
// declares the same four — the four §4.5-d names as the ones the normalizer
// claims to absorb. So the normalizer absorbs exactly those and nothing else:
//
//   formatting-and-comment-differences — absorbed by parsing at all. An AST
//     carries no whitespace, no line breaks, no quote style, no trailing comma
//     and no comment, so the class is gone before any rule runs.
//
//   alpha-renaming — every binding a function introduces is renamed to its
//     position: the first parameter of a function is p0, the first local is v0.
//     A NAME THAT IS NOT A BINDING IS LEFT ALONE. history.past is a property of
//     an argument and renaming it would make two different programs one, which
//     is the line tasks/t-take-back's p-01 was written wrong across first.
//
//   independent-statement-reordering — top-level declarations are sorted by
//     their normalized body. Statements INSIDE a function are not: two
//     statements are independent only if neither reads what the other writes,
//     and a normalizer that sorted them would absorb a transformation that is
//     not always meaning-preserving — which §153 records a pair getting wrong
//     over a type guard.
//
//   equivalent-syntax-forms — the pairs §4.5-d names: a function declaration
//     for a bound arrow, a ternary for an if, a template literal for a
//     concatenation. Each is rewritten to one side.
//
// WHAT IT DOES NOT DO. It does not decide whether two programs behave the same.
// It decides whether one is the other under the declared transformations, which
// is what §0.3 defines the class as and what §5.2-D says the judge is an
// instrument for. A pair that changes behaviour and a pair that changes
// something the class does not cover both come back NOT EQUIVALENT, and only
// the conformance test says how often that answer is right.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import { createHash } from 'node:crypto';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// ---- the parser ----------------------------------------------------------------
//
// The same resolution tools/build-pairs.mjs uses, and for the same reason: a
// judge that cannot find a parser must refuse rather than answer, because "no
// difference found" and "nothing was looked at" are the same green.
export function findTypescript() {
  const tried = [];
  const candidates = [join(ROOT, 'node_modules', 'typescript', 'lib', 'typescript.js')];
  for (const base of [
    join(homedir(), 'AppData', 'Local', 'npm-cache', '_npx'),
    join(homedir(), '.npm', '_npx'),
  ]) {
    if (!existsSync(base)) continue;
    for (const d of readdirSync(base)) {
      candidates.push(join(base, d, 'node_modules', 'typescript', 'lib', 'typescript.js'));
    }
  }
  for (const c of candidates) { tried.push(c); if (existsSync(c)) return { path: c, tried }; }
  return { path: null, tried };
}

let ts = null;
export async function parser() {
  if (ts) return ts;
  const found = findTypescript();
  if (!found.path) {
    throw new Error('no typescript to parse with. Run npm install at the repository root.');
  }
  const mod = await import(`file:///${found.path.split(String.fromCharCode(92)).join('/')}`);
  ts = mod.default ?? mod;
  return ts;
}

/** The transformation classes this normalizer absorbs, and its version. */
export const RULE = {
  absorbs: [
    'formatting-and-comment-differences',
    'alpha-renaming',
    'independent-statement-reordering',
    'equivalent-syntax-forms',
  ],
  _absorbs_why: "§4.5-d names these four as the ones the normalizer claims to absorb, and §0.3 puts the equivalence class on the task's DECLARED classes. Every pool task in this repository declares exactly these four.",
  alpha: 'a parameter is renamed to its position; a local is renamed to the digest of its own initializer, iterated to a fixpoint so that a local naming another local settles too; a top-level binding the module does NOT export is renamed by the same rule and the same fixpoint, and an EXPORTED one keeps its name because it is the module interface an importer writes rather than a binding this file may rename; properties and imports left alone, and an optional chain `?.` is printed as itself rather than as a dot, because whether an access short-circuits is behaviour. A BINDING PATTERN THE SYNTAX RULE LEAVES STANDING — one over a call, `const [x, setX] = useState(…)` — binds names as well, and each takes the name of the declaration it stands in followed by its path in the pattern (an index in an array pattern, the property key in an object one), so the parameter, the local and the top-level rule reach it alike; an element of an object pattern is printed as its key and its binding, which is what makes `{ a }` and `{ a: b }` one shorthand away from each other rather than two shapes',
  formatting: 'parsing removes whitespace, line breaks, quote style and comments; a statement s closing semicolon is a token the tree keeps, and it is dropped, because whether a statement ends in `;` or in a line break the parser reads as one is the style a formatter decides. The two semicolons inside a `for (;;)` header are not closing anything and stay, since which slot of the header an expression sits in is the program',
  reordering: 'top-level declarations sorted by normalized body, and the top level s other statements put through the same run rule the inside of a function uses; a class body is a list too, so its properties and its methods sort by the same rule, with a property that names another member barred from crossing it',
  _reordering_why: 'Two statements are independent only if neither reads what the other writes, and a type guard is data flow. A normalizer that sorted them blind would absorb a transformation that is not always meaning-preserving. Sorting only the top-level DECLARATIONS was the other half of the mistake: it left `const items = ref(...)` beside `const notes = ref(...)` in source order, which is what a <script setup> is made of, and left an Angular component s state — held in class properties — unreachable altogether.',
  components: "a .vue or .svelte file is split at its <script> block: the script is normalized as a program and the markup as markup. In the markup, whitespace containing a NEWLINE against a tag boundary is the pretty-printer s and goes; whitespace without one stays, because the space between two inline elements is content. An Angular component holds the same markup inside @Component({ template: `...` }), so a property named template holding a literal with no substitution goes through the markup rule as well — one transformation, absorbed in five frameworks rather than four.",
  syntax: 'a ternary, an if-with-else, a guard-and-return and a && or || are one form, and a conditional on a negative condition is flipped to the positive one with its branches exchanged; a template literal, a concatenation and String() of one thing are one form; a concise arrow body and a block holding one return are one form; a function declaration and a bound arrow assigned to a const are one form; a negated equality is the inequality and a comparison against a boolean literal is the value; an array or object binding pattern whose source is a PLAIN REFERENCE — a name, this, or a property chain over one — is the index or property access it stands for, a rest element being a slice, so `const [a, ...r] = xs` and `const a = xs[0]; const r = xs.slice(1)` are one form. A default, a nested pattern, a computed key, an object rest, or a source that is a call is left alone: expanding those would evaluate something twice or change what a missing value means. The expansion reads the source as an ARRAY, which is what the pattern is written against in every pair here and what the normalizer cannot check without types; a pattern over a Set or a Map is not the same program as an index into it, and that limit is stated rather than hidden',
  types: 'TYPES ARE NOT MEANING. A type annotation, a type assertion written as `as`, `!` or `satisfies`, a type argument list, a type parameter list, a type-only import or export, an interface, a type alias, an overload signature, a bodiless method, an index signature, an implements clause, and an accessibility, readonly or override modifier on a class MEMBER are erased at compile time and change nothing the core acceptance set can observe, so they are dropped before anything is rendered. What is KEPT because it runs: an enum, a namespace, a decorator, a static member, and any modifier on a CONSTRUCTOR PARAMETER, which is a parameter property and emits an assignment. An angle-bracket assertion `<T>x` is not unwrapped, because a .tsx file reads it as an element. A .tsx file is parsed as TSX rather than as TypeScript, and JSX text is read the way JSX reads it — lines trimmed and joined with one space, a whitespace-only line holding a newline dropped, a comment-only expression dropped — so that a line break inside markup is formatting there as it is everywhere else',
  _types_why: "§0.3 s equivalence class is the meaning-preserving transformations, and the meaning this benchmark can observe is what the core acceptance set observes: behaviour. Two artifacts that both BUILD and differ only in erased syntax cannot differ there. The position before this one — types as content — was never stated; it was the fallback renderer printing every child of every node, and its cost on the pair set was one pair (t-take-back/p-06, five judgments) while its cost on model output, which adds and omits annotations freely, is measured by no pair here. The cost of THIS position is the one corpus/judge-residue.json named: two files differing only in an assertion become one. On the 505 known-inequivalent pairs that cost is zero, because every one of them builds and differs at run time — which is what the false-positive side of the conformance test is for.",
  reordering_inside: 'runs of adjacent SIMPLE statements — a declaration, an assignment, or an import that BINDS names — sort when no two of them touch the same name. Control flow is a barrier: a guard writes nothing and reads one name, so a def-use rule alone would let it move past the statement that depends on the narrowing it performs. Two things cross a barrier all the same: a declaration with NO initializer, which evaluates nothing and so may move past any statement that does not mention the name it binds; and a run of two or more guards on the same subject against DISTINCT literals, which cannot both fire and is therefore rendered as a sorted set rather than a sequence. A repeated literal, two subjects, or a guard that does not return is left as a barrier.',
};

/**
 * The version of a judge: a digest of its RULE texts AND of its code, the code
 * taken as a token stream with comments, JSDoc and layout removed.
 *
 * WHY THE CODE IS IN IT. VERSION was a digest of the RULE texts alone, and §158
 * records a fix to what the judge answers — `x?.y` printed as `x.y` — that
 * moved nothing in it until a sentence was added to RULE.alpha for it. A
 * version that digests the rule as WRITTEN can stand still while the rule as
 * RUN moves, and a version that stands still across a behaviour change is a
 * name for two different judges.
 *
 * WHY THE COMMENTS ARE NOT. A version that moved on every comment edit would
 * move on nothing that matters and say nothing either. So the code is read
 * through the parser this repository already needs, and only its tokens are
 * digested: a comment, a JSDoc block, an indentation or a line break changes
 * nothing; a token does. A refactor that changes no behaviour still moves it,
 * which is the cost of not having to decide what a refactor is.
 *
 * WHY A TOKEN STREAM AND NOT A PRINTER. TypeScript's printer would strip the
 * comments too, but its output is the printer's and moves with the compiler
 * version; the tokens of a JavaScript file are the language's, and two
 * versions of the parser agree on them.
 */
export function versionOf(rule, source) {
  const T = ts;
  const sf = T.createSourceFile('judge.mjs', source, T.ScriptTarget.ES2022, false, T.ScriptKind.JS);
  const tokens = [];
  const walk = (n) => {
    if (n.kind === T.SyntaxKind.JSDoc) return;
    const kids = n.getChildren(sf);
    if (kids.length === 0) { const t = n.getText(sf); if (t) tokens.push(t); return; }
    for (const k of kids) walk(k);
  };
  walk(sf);
  return createHash('sha256')
    .update(JSON.stringify([rule.absorbs, rule.alpha, rule.reordering, rule.reordering_inside, rule.syntax, rule.components, rule.types, rule.formatting, tokens.join(' ')]))
    .digest('hex').slice(0, 16);
}

await parser();
export const VERSION = versionOf(RULE, readFileSync(fileURLToPath(import.meta.url), 'utf8'));

// ---- §5.2-D's branch, which is a rule and not a sentence -------------------------
//
// §6.4's θ_D / θ'_D row registers the two rates the judge is held to, and §5.2-D
// makes the judge "valid only if it passes a conformance test" against them. The
// verdict lives here rather than in the conformance test because the conformance
// test printed it as a LITERAL for one revision — "The false-negative limit
// CLEARS theta_D on both estimators" — which was true when written and false one
// commit later, after the pair set was repaired and the rate went from 32/402 to
// 5/402. Nothing tested that line, because the self-test tests this file and the
// conformance test had none of its own.
//
// A rule an instrument states is a rule something can be pointed at.
export const THRESHOLDS = {
  theta_D: 0.05,
  theta_prime_D: 0.02,
  _source: '§6.4 — the values are design targets and no source supplies them, which that row states',
  _side: '§5.2-D reads them on the one-sided 95% LOWER limit of the measured rate rather than on the point estimate, so the test fires where the sample rules the threshold out and not where the point estimate happens to sit past it',
};

/**
 * Which branch of §5.2-D a measured judge takes.
 *
 * `fn` and `fp` are the one-sided 95% LOWER limits, not the point estimates. A
 * limit ABOVE its threshold means the sample rules the threshold out, which is
 * what demotes D; a limit at or below it is a judge the sample does not condemn,
 * which is not the same as a judge the sample vindicates.
 */
export function branch(fn, fp) {
  const fnOver = fn > THRESHOLDS.theta_D;
  const fpOver = fp > THRESHOLDS.theta_prime_D;
  return {
    fn_exceeds_theta_D: fnOver,
    fp_exceeds_theta_prime_D: fpOver,
    branch: fnOver || fpOver ? 'instrument' : 'scored',
    why: fnOver || fpOver
      ? `the ${[fnOver ? 'false-negative' : null, fpOver ? 'false-positive' : null].filter(Boolean).join(' and ')} limit clears its threshold`
      : 'neither limit clears its threshold on this sample',
  };
}

// ---- normalization ---------------------------------------------------------------

/**
 * A canonical string for a source file.
 *
 * Two files normalize to the same string when one is the other under the four
 * declared transformations. The string is a rendering of the AST rather than of
 * the text, so everything the parser drops — comments, whitespace, quote style
 * — is gone before the first rule runs.
 *
 * WHAT THE FIRST VERSION MISSED, AND HOW IT WAS FOUND. It absorbed a ternary
 * written as an if-with-else and not one written as a GUARD AND A RETURN; it
 * rendered a concise arrow body differently from a block holding one return; it
 * told a function declaration from a bound arrow assigned to a const; and it
 * reordered nothing at all inside a function. Its conformance test said so:
 * 117 of 384 known-equivalent pairs came back different, across three of the
 * four classes it claims to absorb. Every rule below the first four is there
 * because a pair the pool had already measured landed on it.
 */
/**
 * A binding pattern over a plain reference, written out as the accesses it
 * stands for. Done on the SOURCE and re-parsed, rather than on the tree, so
 * that every rule after it — the locals' digest names first of all — sees
 * `const next = xs[0]` and never a pattern.
 *
 * WHAT IS EXPANDED AND WHAT IS NOT. The source must be a plain reference — a
 * name, `this`, or a property chain over one, possibly under an assertion or
 * parentheses — because the expansion reads it once per element and a call
 * would run once per element too. Each element must be a bare name: a default
 * changes what an undefined slot means, a nested pattern is another statement,
 * a computed key is an expression, an object rest is an omission. Anything else
 * leaves the statement exactly as written.
 *
 * THE SOURCE IS TAKEN FOR AN ARRAY. A pattern over a Set or a Map destructures
 * through the iterator and an index into it reads undefined, so the two are
 * not one program; the normalizer has no types and cannot tell. Every pair in
 * the pool destructures an array, and RULE.syntax says so rather than
 * pretending the rule knows.
 */
function expandDestructuring(T, source, filename, scriptKind) {
  const LF = String.fromCharCode(10);
  const K = T.SyntaxKind;
  const plain = (e) => T.isIdentifier(e) || e.kind === K.ThisKeyword
    || (T.isPropertyAccessExpression(e) && !e.questionDotToken && plain(e.expression));
  const pure = (e) => plain(e)
    || ((T.isAsExpression(e) || T.isNonNullExpression(e) || T.isSatisfiesExpression(e) || T.isParenthesizedExpression(e)) && pure(e.expression));
  const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
  for (let round = 0; round < 8; round++) {
    const file = T.createSourceFile(filename, source, T.ScriptTarget.ES2022, true, scriptKind);
    const edits = [];
    const expand = (stmt) => {
      const decls = stmt.declarationList.declarations;
      if (!decls.some((d) => T.isArrayBindingPattern(d.name) || T.isObjectBindingPattern(d.name))) return null;
      const flags = stmt.declarationList.flags;
      const kw = (flags & T.NodeFlags.Const) ? 'const' : (flags & T.NodeFlags.Let) ? 'let' : 'var';
      const mods = (stmt.modifiers ?? []).map((m) => m.getText(file)).join(' ');
      const head = (mods ? mods + ' ' : '') + kw + ' ';
      const out = [];
      for (const d of decls) {
        if (T.isIdentifier(d.name)) { out.push(head + d.getText(file) + ';'); continue; }
        if (!d.initializer || !pure(d.initializer)) return null;
        const src = plain(d.initializer) ? d.initializer.getText(file) : '(' + d.initializer.getText(file) + ')';
        const els = d.name.elements;
        if (T.isArrayBindingPattern(d.name)) {
          for (let i = 0; i < els.length; i++) {
            const el = els[i];
            if (T.isOmittedExpression(el)) continue;
            if (el.initializer || el.propertyName || !T.isIdentifier(el.name)) return null;
            if (el.dotDotDotToken) {
              if (i !== els.length - 1) return null;
              out.push(head + el.name.text + ' = ' + src + '.slice(' + i + ');');
            } else {
              out.push(head + el.name.text + ' = ' + src + '[' + i + '];');
            }
          }
        } else {
          for (const el of els) {
            if (el.dotDotDotToken || el.initializer || !T.isIdentifier(el.name)) return null;
            let key;
            if (!el.propertyName) key = el.name.text;
            else if (T.isIdentifier(el.propertyName)) key = el.propertyName.text;
            else if (T.isStringLiteral(el.propertyName)) key = el.propertyName.text;
            else return null;
            const access = IDENT.test(key) ? src + '.' + key : src + '[' + JSON.stringify(key) + ']';
            out.push(head + el.name.text + ' = ' + access + ';');
          }
        }
      }
      return out.join(LF);
    };
    const visit = (nd) => {
      if (T.isVariableStatement(nd)) {
        const text = expand(nd);
        // An expanded statement is not descended into: a declarator that holds
        // a function with a pattern of its own is reached on the next round,
        // after this edit has been applied, so no two edits overlap.
        if (text !== null) { edits.push({ start: nd.getStart(file), end: nd.getEnd(), text }); return; }
      }
      nd.forEachChild(visit);
    };
    visit(file);
    if (!edits.length) return source;
    edits.sort((a, b) => b.start - a.start);
    for (const e of edits) source = source.slice(0, e.start) + e.text + source.slice(e.end);
  }
  return source;
}

export async function normalize(source, filename = 'x.ts', collect = null) {
  const T = await parser();
  // A .tsx FILE IS PARSED AS TSX. Read as TypeScript, `<li>` is an assertion to
  // the type li — a parse of something that is not a program, the defect
  // RULE.components records for .vue and .svelte — and it happened to work for
  // as long as every child of every node was printed. Under RULE.types a type
  // node is dropped, and a tag name that the parser took for a type would be
  // dropped with it.
  const scriptKind = /\.tsx$/i.test(filename) ? T.ScriptKind.TSX : T.ScriptKind.TS;
  source = expandDestructuring(T, source, filename, scriptKind);
  const file = T.createSourceFile(filename, source, T.ScriptTarget.ES2022, true, scriptKind);

  // A STATEMENT THAT IS ONLY A TYPE IS NOT A STATEMENT. See RULE.types. An
  // import whose every binding is type-only is elided by the compiler whether
  // or not it says `import type`, so it is read the same way.
  const typeOnly = (s) => typeof s !== 'string' && (
    T.isTypeAliasDeclaration(s) || T.isInterfaceDeclaration(s)
    || (T.isImportDeclaration(s) && !!s.importClause && (
      !!s.importClause.isTypeOnly
      || (!s.importClause.name && !!s.importClause.namedBindings && T.isNamedImports(s.importClause.namedBindings)
        && s.importClause.namedBindings.elements.length > 0
        && s.importClause.namedBindings.elements.every((e) => e.isTypeOnly))))
    || (T.isExportDeclaration(s) && !!s.isTypeOnly)
    || (T.isFunctionDeclaration(s) && !s.body)
    || (s.modifiers ?? []).some((m) => m.kind === T.SyntaxKind.DeclareKeyword)
  );

  // --- the names a binding pattern binds, and the path to each ---------------
  //
  // THE RENAMING RULES REACHED A NAME ONLY WHERE THE DECLARATION WAS ONE. A
  // pattern over a plain reference is expanded before this (expandDestructuring)
  // and arrives as plain locals, but a pattern over a CALL is left standing —
  // expanding it would run the call once per element — and the names it bound
  // were renamed by nothing. `const [x, setX] = useState(…)` is how a React
  // component holds state and `createSignal` is the same shape in Solid, so a run
  // that called its state `list` where the reference says `tallies` came back
  // NOT EQUIVALENT on a pure alpha-renaming. The pair set never renamed one (0 of
  // 362 variant files that destructure state), and the D arm's model output was
  // the first sample to: audit §245.
  //
  // So a pattern yields each name it binds with its PATH — `@0` for an array
  // slot, `@...1` for a rest from slot 1, `@.key` for an object property, nested
  // paths joined — and the caller prefixes the name its own rule gives the whole
  // declaration. An identifier is the empty path, which leaves every name the
  // rules gave before exactly as it was.
  const patternKey = (el) => {
    if (el.dotDotDotToken) return '...';
    const pn = el.propertyName;
    if (!pn) return T.isIdentifier(el.name) ? el.name.text : '?';
    if (T.isIdentifier(pn) || T.isStringLiteral(pn) || T.isNumericLiteral(pn)) return pn.text;
    return `[${pn.getText(file)}]`;
  };
  const patternBindings = (name, path = '', out = []) => {
    if (T.isIdentifier(name)) { out.push([name.text, path]); return out; }
    if (T.isArrayBindingPattern(name)) {
      name.elements.forEach((el, i) => {
        if (T.isOmittedExpression(el)) return;
        patternBindings(el.name, `${path}@${el.dotDotDotToken ? '...' : ''}${i}`, out);
      });
    } else if (T.isObjectBindingPattern(name)) {
      for (const el of name.elements) patternBindings(el.name, `${path}@.${patternKey(el)}`, out);
    }
    return out;
  };

  // --- what a statement reads and what it writes ----------------------------
  //
  // §4.5-d's independent-statement-reordering is "two statements neither of
  // which reads what the other writes". That is a def-use question and it is
  // answered here rather than assumed: a normalizer that sorted every adjacent
  // pair would absorb a transformation that is not always meaning-preserving,
  // and §153 records a pair that got exactly that wrong over a type guard.
  const idsOf = (node, out = new Set()) => {
    if (!node) return out;
    if (T.isIdentifier(node)) { out.add(node.text); return out; }
    // A property name is not a reference to a binding.
    if (T.isPropertyAccessExpression(node)) return idsOf(node.expression, out);
    node.forEachChild((c) => idsOf(c, out));
    return out;
  };

  const defUse = (stmt) => {
    const writes = new Set();
    const reads = new Set();
    // An already-rendered guard chain. It returns on every arm, so it is a
    // barrier like the control flow it stands for.
    if (typeof stmt === 'string') return { writes, reads, simple: false, mentions: new Set() };
    if (T.isVariableStatement(stmt)) {
      for (const d of stmt.declarationList.declarations) {
        if (T.isIdentifier(d.name)) writes.add(d.name.text);
        else idsOf(d.name, writes);
        idsOf(d.initializer, reads);
      }
      // A DECLARATION WITH NO INITIALIZER RUNS NOTHING. See independent().
      const pureDecl = stmt.declarationList.declarations.every((d) => !d.initializer);
      return { writes, reads, simple: true, pureDecl, mentions: touches(stmt) };
    }
    // AN IMPORT THAT BINDS NAMES IS A DECLARATION. Two of them can be written in
    // either order — tasks/t-note-list's p-04 exchanges `import { createSignal }`
    // with `import type { JSX }` from the same module — and until this they were
    // barriers, because defUse only knew variable statements and assignments.
    //
    // A BARE `import './x'` IS NOT. It binds nothing and is there for what
    // evaluating the module does, so its position is the whole point and it
    // stays a barrier. The order of two BINDING imports is still observable in
    // principle, through the order their module bodies run in; the class §4.5-d
    // declares treats them as independent, and this is that class rather than a
    // claim about evaluation order.
    if (T.isImportDeclaration(stmt)) {
      const clause = stmt.importClause;
      if (!clause) return { writes, reads, simple: false, mentions: touches(stmt) };
      if (clause.name) writes.add(clause.name.text);
      const b = clause.namedBindings;
      if (b) {
        if (T.isNamespaceImport(b)) writes.add(b.name.text);
        else for (const e of b.elements) writes.add(e.name.text);
      }
      return { writes, reads, simple: true, mentions: touches(stmt) };
    }
    if (T.isExpressionStatement(stmt)) {
      const e = stmt.expression;
      if (T.isBinaryExpression(e) && e.operatorToken.kind === T.SyntaxKind.EqualsToken) {
        idsOf(e.left, writes);
        idsOf(e.right, reads);
        return { writes, reads, simple: true, mentions: touches(stmt) };
      }
      // A call, an update, anything else: it may do anything, so it is a
      // barrier rather than a statement with a known effect.
      return { writes, reads, simple: false, mentions: touches(stmt) };
    }
    // Control flow — a return, an if, a loop, a throw — is a BARRIER. A guard
    // writes nothing and reads one name, so a def-use rule alone would let it
    // move past the statement that depends on the narrowing it performs, which
    // is the case §153 records.
    return { writes, reads, simple: false, mentions: touches(stmt), exclusive: exclusiveGuard(stmt) };
  };

  // A statement's whole name set, barrier or not. defUse reports the reads and
  // writes of the shapes it understands and leaves both empty for a barrier,
  // which is right for the def-use rule and useless for the two rules below —
  // each of which has to ask what a barrier MENTIONS.
  const touches = (stmt) => (typeof stmt === 'string' ? new Set() : idsOf(stmt));

  /** `if (<x> === <literal>) return ...;` — the shape two guards are exclusive in. */
  const exclusiveGuard = (stmt) => {
    if (typeof stmt === 'string') return null;
    if (!T.isIfStatement(stmt) || stmt.elseStatement) return null;
    const then = T.isBlock(stmt.thenStatement)
      ? (stmt.thenStatement.statements.length === 1 ? stmt.thenStatement.statements[0] : null)
      : stmt.thenStatement;
    if (!then || !T.isReturnStatement(then)) return null;
    const e = stmt.expression;
    if (!T.isBinaryExpression(e)) return null;
    if (e.operatorToken.kind !== T.SyntaxKind.EqualsEqualsEqualsToken) return null;
    const lit = e.right;
    if (!T.isStringLiteral(lit) && !T.isNumericLiteral(lit) && !T.isNoSubstitutionTemplateLiteral(lit)) return null;
    return { subject: e.left.getText(file), literal: lit.text };
  };

  const independent = (a, b) => {
    // A DECLARATION WITH NO INITIALIZER EVALUATES NOTHING, so it can cross a
    // barrier the def-use rule would stop it at — provided the barrier does not
    // mention the name it binds. tasks/t-saved-notes' p-04 exchanges
    // `let held: unknown;` with the guard `if (raw === null) return [];`: the
    // guard does not mention held and the declaration does not mention raw, and
    // there is nothing to run in either order.
    if (a.pureDecl || b.pureDecl) {
      const [d, other] = a.pureDecl ? [a, b] : [b, a];
      if (other.pureDecl) return true;
      for (const w of d.writes) if (other.mentions.has(w)) return false;
      return true;
    }
    // TWO GUARDS ON THE SAME SUBJECT AGAINST DIFFERENT LITERALS CANNOT BOTH
    // FIRE, so whichever is written first, the same one runs. tasks/t-stock-list's
    // p-04 exchanges `if (filter === 'in') return …` with
    // `if (filter === 'out') return …`. The exclusion is decided here rather
    // than assumed: same subject text, two literals, and each guard returns —
    // anything else stays a barrier, because two guards that can both be true
    // are not independent at all.
    if (a.exclusive && b.exclusive
        && a.exclusive.subject === b.exclusive.subject
        && a.exclusive.literal !== b.exclusive.literal) return true;
    if (!a.simple || !b.simple) return false;
    for (const w of a.writes) if (b.reads.has(w) || b.writes.has(w)) return false;
    for (const w of b.writes) if (a.reads.has(w) || a.writes.has(w)) return false;
    return true;
  };

  /** Sort each maximal run of pairwise-independent simple statements. */
  const reorder = (stmts, renderOne) => {
    const info = stmts.map(defUse);
    const out = [];
    let i = 0;
    while (i < stmts.length) {
      let j = i;
      while (j + 1 < stmts.length && (() => {
        for (let k = i; k <= j; k++) if (!independent(info[k], info[j + 1])) return false;
        return true;
      })()) j += 1;
      const run = stmts.slice(i, j + 1).map(renderOne);
      if (run.length > 1) run.sort();
      out.push(...run);
      i = j + 1;
    }
    return out;
  };

  const render = (node, scope) => {
    const kind = T.SyntaxKind[node.kind];

    // --- alpha-renaming -----------------------------------------------------
    if (T.isIdentifier(node)) {
      const renamed = scope.get(node.text);
      return renamed ?? `id:${node.text}`;
    }
    // A property name is not a binding. history.past is a property of an
    // argument, and renaming it would make two different programs one.
    //
    // `?.` IS KEPT. The first version of this rule printed every access with a
    // dot, so `x?.y` and `x.y` were one string — and it went unseen for as long
    // as `x!` was content, because the pair that would have shown it, `x!.y`
    // against `x?.y`, differed on the `!`. RULE.types erased the `!`, the
    // negative control for it fired, and what it caught was this line.
    if (T.isPropertyAccessExpression(node)) {
      return `prop(${render(node.expression, scope)}${node.questionDotToken ? '?.' : '.'}${node.name.text})`;
    }
    if (T.isPropertyAssignment(node)) {
      const key = T.isIdentifier(node.name) ? node.name.text : node.name.getText();
      // A `template:` PROPERTY HOLDS MARKUP, NOT A STRING. §5.2-D asks for one
      // judge, and RULE.components already says a .vue or .svelte file is split
      // at its <script> block so the markup half goes through the markup rule.
      // Angular puts the same markup inside @Component({ template: `...` }),
      // where it reaches the normalizer as an ordinary literal — so reflowing a
      // tag across lines was absorbed in four frameworks and not the fifth,
      // although it is one transformation. Nothing else is treated as markup:
      // the property must be named template and hold a literal with no
      // substitution, because a substitution is a program and not markup.
      if (key === 'template'
          && (T.isNoSubstitutionTemplateLiteral(node.initializer) || T.isStringLiteral(node.initializer))) {
        return `pair(template=markup:${normalizeMarkup(node.initializer.text)})`;
      }
      return `pair(${key}=${render(node.initializer, scope)})`;
    }
    if (T.isShorthandPropertyAssignment(node)) {
      return `pair(${node.name.text}=${render(node.name, scope)})`;
    }
    // AN ELEMENT OF AN OBJECT PATTERN IS A KEY AND A BINDING, the same split the
    // two lines above make for an object literal. Printed child by child, `{ a }`
    // was one identifier and `{ a: b }` a property name, a colon and an
    // identifier, so the renaming that gives b the name a had still left two
    // shapes — and the property name went through the scope as if it were a
    // reference, which it is not.
    if (T.isBindingElement(node) && T.isObjectBindingPattern(node.parent)) {
      const init = node.initializer ? `=${render(node.initializer, scope)}` : '';
      return `bindprop(${patternKey(node)}=${render(node.name, scope)}${init})`;
    }

    // --- equivalent-syntax-forms ---------------------------------------------

    // ONE PLACE BUILDS EVERY CONDITIONAL, so the flip rule below reaches a
    // ternary, an if-with-else, a guard-and-return and a && alike.
    //
    // THE FLIP. `c ? A : B` and `!c ? B : A` are one form, and so are
    // `a !== b ? A : B` and `a === b ? B : A`. An author writing a guard
    // reaches for the negative — "if this is not the row, give it back" — and
    // an author writing a ternary reaches for the positive. Without this the
    // two are different strings and four pairs the pool had already measured
    // came back as false negatives.
    const conditional = (cond, whenTrue, whenFalse) => {
      let c = render(cond, scope);
      let a = whenTrue;
      let b = whenFalse;
      const flip = () => { const t = a; a = b; b = t; };
      if (c.startsWith('not(') && c.endsWith(')')) { c = c.slice(4, -1); flip(); }
      else {
        const m = /^bin\((.*)!==(.*)\)$/.exec(c);
        if (m) { c = `bin(${m[1]}===${m[2]})`; flip(); }
      }
      return `cond(${c}?${a}:${b})`;
    };

    // A ternary is an if. Both land on the same shape.
    if (T.isConditionalExpression(node)) {
      return conditional(node.condition, render(node.whenTrue, scope), render(node.whenFalse, scope));
    }
    if (T.isIfStatement(node) && node.elseStatement) {
      return conditional(node.expression, render(node.thenStatement, scope), render(node.elseStatement, scope));
    }
    // `a && b` is `a ? b : false` and `a || b` is `a ? true : b`. §4.5-d names
    // "a ternary for an if", and a conjunction is the third way to write the
    // same choice — which is what tasks/t-due-dates' p-06 exchanges.
    if (T.isBinaryExpression(node) && node.operatorToken.kind === T.SyntaxKind.AmpersandAmpersandToken) {
      return conditional(node.left, render(node.right, scope), 'FalseKeyword:false');
    }
    if (T.isBinaryExpression(node) && node.operatorToken.kind === T.SyntaxKind.BarBarToken) {
      return conditional(node.left, 'TrueKeyword:true', render(node.right, scope));
    }

    // A negated equality is the inequality, and a comparison against a boolean
    // literal is the value. `!(a === b)` and `a !== b` are one form; so are
    // `x === false` and `!x`.
    if (T.isPrefixUnaryExpression(node) && node.operator === T.SyntaxKind.ExclamationToken) {
      const inner = node.operand;
      const un = T.isParenthesizedExpression(inner) ? inner.expression : inner;
      if (T.isBinaryExpression(un)) {
        const flip = {
          [T.SyntaxKind.EqualsEqualsEqualsToken]: '!==',
          [T.SyntaxKind.ExclamationEqualsEqualsToken]: '===',
          [T.SyntaxKind.EqualsEqualsToken]: '!=',
          [T.SyntaxKind.ExclamationEqualsToken]: '==',
        }[un.operatorToken.kind];
        if (flip) return `bin(${render(un.left, scope)}${flip}${render(un.right, scope)})`;
      }
      return `not(${render(un, scope)})`;
    }
    if (T.isBinaryExpression(node)) {
      const op = node.operatorToken.kind;
      const eq = op === T.SyntaxKind.EqualsEqualsEqualsToken;
      const ne = op === T.SyntaxKind.ExclamationEqualsEqualsToken;
      if (eq || ne) {
        for (const [a, b] of [[node.left, node.right], [node.right, node.left]]) {
          if (b.kind === T.SyntaxKind.FalseKeyword) return eq ? `not(${render(a, scope)})` : render(a, scope);
          if (b.kind === T.SyntaxKind.TrueKeyword) return eq ? render(a, scope) : `not(${render(a, scope)})`;
        }
      }
      if (op === T.SyntaxKind.PlusToken) {
        return `concat(${render(node.left, scope)}+${render(node.right, scope)})`;
      }
      return `bin(${render(node.left, scope)}${node.operatorToken.getText(file)}${render(node.right, scope)})`;
    }

    // A template literal, a concatenation and String() of one thing are one
    // form. §4.5-d names "a template literal for a concatenation"; String(x) is
    // the same substitution written a third way.
    if (T.isTemplateExpression(node)) {
      const parts = [];
      if (node.head.text) parts.push(`str:${node.head.text}`);
      for (const span of node.templateSpans) {
        parts.push(render(span.expression, scope));
        if (span.literal.text) parts.push(`str:${span.literal.text}`);
      }
      return `concat(${parts.join('+')})`;
    }
    if (T.isCallExpression(node) && T.isIdentifier(node.expression) && node.expression.text === 'String'
        && node.arguments.length === 1 && !scope.has('String')) {
      return `concat(${render(node.arguments[0], scope)})`;
    }
    if (T.isNoSubstitutionTemplateLiteral(node)) return `str:${node.text}`;
    if (T.isStringLiteral(node)) return `str:${node.text}`;
    if (T.isParenthesizedExpression(node)) return render(node.expression, scope);

    // --- types are not meaning (RULE.types) ------------------------------------
    // `x as T`, `x!` and `x satisfies T` are x. The angle-bracket form is NOT
    // unwrapped: a .tsx file reads `<T>x` as an element, and a rule that saw
    // through it would see through a tag.
    if (T.isAsExpression(node) || T.isNonNullExpression(node) || T.isSatisfiesExpression(node)) {
      return render(node.expression, scope);
    }
    // JSX text, read the way JSX reads it. Text on one line is content, space
    // included; text across lines is trimmed line by line and joined with one
    // space, and a whitespace-only run holding a newline is nothing at all.
    if (T.isJsxText(node)) {
      const text = node.text;
      if (!/[\r\n]/.test(text)) return `jsxtext:${text}`;
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      return lines.length ? `jsxtext:${lines.join(' ')}` : null;
    }
    // `{/* a comment */}` is an expression holding nothing.
    if (T.isJsxExpression(node) && !node.expression) return null;

    // A return carries its expression and nothing else, so a concise arrow body
    // and a block holding one return land on the same string.
    if (T.isReturnStatement(node)) {
      return node.expression ? `return ${render(node.expression, scope)}` : 'return';
    }

    // --- functions, and the scope they introduce ------------------------------
    if (T.isFunctionDeclaration(node) || T.isFunctionExpression(node) || T.isArrowFunction(node) || T.isMethodDeclaration(node)) {
      const inner = new Map(scope);
      node.parameters.forEach((p, i) => {
        for (const [n, path] of patternBindings(p.name)) inner.set(n, `p${i}${path}`);
      });
      // A LOCAL IS NAMED AFTER WHAT IT IS, NOT AFTER WHERE IT STANDS.
      //
      // Positional names — first is v0, second v1 — fight the reordering rule:
      // exchange two declarations and the two names exchange slots, so every
      // use of them below renders differently and no sort can undo it. Three
      // known-equivalent pairs landed on exactly that.
      //
      // So the name is the digest of the local's own initializer, rendered in
      // the scope as it stands BEFORE any local is bound. Two declarations that
      // swap keep their names. Two locals with identical initializers would
      // collide, and the counter after the digest is what keeps them apart in
      // the order they are declared — which is the one case where position is
      // the only thing telling them apart.
      if (node.body && T.isBlock(node.body)) {
        const outer = new Map(inner);
        const locals = [];
        for (const stmt of node.body.statements) {
          if (!T.isVariableStatement(stmt) || typeOnly(stmt)) continue;
          // A pattern is a local too: each name it binds is named below after
          // the declaration's digest and its own path in the pattern.
          for (const d of stmt.declarationList.declarations) locals.push(d);
        }
        // TO A FIXPOINT, because a local's initializer can name another local.
        // Seeding once against the outer scope leaves `const b = [...a]` reading
        // `id:a`, so renaming `a` renames `b`'s digest with it and the pair
        // stops matching — which is what tasks/t-due-dates' p-02 landed on the
        // first time this rule existed. Each round re-renders every initializer
        // with the names the round before assigned, and the mapping stops
        // moving once no local's name depends on a raw one.
        let previous = '';
        for (let round = 0; round < 8; round++) {
          const taken = new Map();
          const next = new Map(outer);
          for (const d of locals) {
            const scopeForSeed = round === 0 ? outer : inner;
            const seed = d.initializer ? render(d.initializer, scopeForSeed) : 'uninitialised';
            const key = createHash('sha256').update(seed).digest('hex').slice(0, 8);
            const nth = taken.get(key) ?? 0;
            taken.set(key, nth + 1);
            const base = `v:${key}${nth ? '#' + nth : ''}`;
            for (const [n, path] of patternBindings(d.name)) next.set(n, base + path);
          }
          const stamp = [...next].map(([k, v]) => `${k}=${v}`).sort().join(',');
          for (const [k, v] of next) inner.set(k, v);
          if (stamp === previous) break;
          previous = stamp;
        }
      }
      const body = node.body
        ? (T.isBlock(node.body) ? statements(node.body.statements, inner) : `return ${render(node.body, inner)}`)
        : '';
      return `fn(${node.parameters.length}){${body}}`;
    }

    // --- a class body is a list too -------------------------------------------
    //
    // Its members are independent under the same rule the top level and the
    // inside of a function use: a property whose initializer does not name
    // another member can be written in either order. Angular holds a component's
    // state in class properties, so two pieces of state declared in the other
    // order is a class-member reordering there and a statement reordering in
    // every other framework — the same transformation, and until this it was
    // absorbed in four frameworks and not the fifth.
    //
    // A METHOD IS NOT SORTED WITH A PROPERTY. Methods are hoisted onto the
    // prototype and properties run in order, so a run breaks at the first
    // method: memberDefUse marks anything that is not a property declaration a
    // barrier, which is the same shape defUse has for a call.
    if (T.isClassDeclaration(node) || T.isClassExpression(node)) {
      // WHAT A MEMBER READS IS WRITTEN `this.x`, AND idsOf DOES NOT SEE IT.
      // idsOf drops the property half of a property access on purpose — a
      // property name is not a reference to a binding — but inside a class body
      // `this.a` IS the reference to the member named a, and without this the
      // rule let `b = this.a + 1` sort past the `a = 1` it depends on.
      const memberReads = (node, out = new Set()) => {
        if (!node) return out;
        if (T.isPropertyAccessExpression(node) && node.expression.kind === T.SyntaxKind.ThisKeyword) {
          out.add(node.name.text);
          return out;
        }
        if (T.isIdentifier(node)) { out.add(node.text); return out; }
        if (T.isPropertyAccessExpression(node)) return memberReads(node.expression, out);
        node.forEachChild((c) => memberReads(c, out));
        return out;
      };
      const memberDefUse = (m) => {
        if (T.isPropertyDeclaration(m) && T.isIdentifier(m.name)) {
          const writes = new Set([m.name.text]);
          const reads = memberReads(m.initializer);
          return { writes, reads, simple: true };
        }
        // A METHOD GOES ON THE PROTOTYPE AND DOES NOT RUN AT DECLARATION TIME,
        // so two of them can be written in either order: it declares its name
        // and reads nothing until it is called. tasks/t-note-list's p-04
        // exchanges an Angular component's two handlers, which is the same
        // transformation the other frameworks make on two top-level consts.
        // A property whose initializer names a method still cannot cross it,
        // because memberReads puts that name in the property's reads.
        if (T.isMethodDeclaration(m) && T.isIdentifier(m.name)) {
          return { writes: new Set([m.name.text]), reads: new Set(), simple: true };
        }
        // A constructor, a getter, a setter, an index signature, a static block:
        // each either runs or is not named, so each is a barrier.
        return { writes: new Set(), reads: new Set(), simple: false };
      };
      // RULE.types: an overload signature, an abstract method and an index
      // signature emit nothing and are not members at run time.
      const members = [...node.members].filter((m) =>
        !(T.isMethodDeclaration(m) && !m.body) && !T.isIndexSignatureDeclaration(m));
      const info = members.map(memberDefUse);
      const out = [];
      let i = 0;
      while (i < members.length) {
        let j = i;
        while (j + 1 < members.length && (() => {
          for (let k = i; k <= j; k++) if (!independent(info[k], info[j + 1])) return false;
          return true;
        })()) j += 1;
        const run = members.slice(i, j + 1).map((m) => render(m, scope));
        if (run.length > 1) run.sort();
        out.push(...run);
        i = j + 1;
      }
      // EVERYTHING THAT IS NOT A MEMBER GOES BACK IN. The first version of this
      // rule rendered the members and nothing else, which dropped the class's
      // name, its type parameters and — the one that fired — its DECORATORS.
      // An Angular component carries its whole template inside
      // @Component({ template: `...` }), so a rule that dropped the decorator
      // made every template difference invisible: tasks/t-note-list's ne-07
      // shows the item id where the reference shows the label, and the judge
      // called the two the same. Two known-inequivalent pairs became false
      // positives on a side that had run at zero through five rounds of
      // rule-writing, which is what a side at zero is for.
      const head = (node.modifiers ?? []).map((m) => render(m, scope)).join(',');
      const name = node.name ? node.name.text : '';
      // RULE.types: the type parameters and the implements clause are erased;
      // the extends clause runs, and stays.
      const heritage = (node.heritageClauses ?? [])
        .filter((h) => h.token !== T.SyntaxKind.ImplementsKeyword)
        .map((h) => render(h, scope)).join(',');
      return `class(${head}|${name}||${heritage}){${out.join(';')}}`;
    }
    // --- everything else ------------------------------------------------------
    //
    // Every child is printed, EXCEPT the ones RULE.types erases. The filter is
    // decided per child against its neighbours, because what a type takes with
    // it is written around it: the colon before an annotation, the angle
    // brackets around a type argument list, the comma beside a type-only import
    // specifier.
    const K = T.SyntaxKind;
    const kids0 = node.getChildren(file);
    if (kids0.length === 0) {
      const text = node.getText(file);
      return text === '' ? kind : `${kind}:${text}`;
    }
    const drop = kids0.map((c) => c.kind === K.SyntaxList && c.getChildCount(file) === 0);
    const isTypeArgList = (c) => c.kind === K.SyntaxList && c.getChildCount(file) > 0
      && c.getChildren(file).every((k) => k.kind === K.CommaToken || T.isTypeNode(k) || T.isTypeParameterDeclaration(k));
    const memberModifier = (c) => [K.PrivateKeyword, K.ProtectedKeyword, K.PublicKeyword, K.ReadonlyKeyword, K.OverrideKeyword].includes(c.kind);
    for (let i = 0; i < kids0.length; i++) {
      const c = kids0[i];
      // A type node — but not `extends Base<T>`, which is a type node by kind
      // and a run-time expression by nature; its own type arguments go below.
      if (T.isTypeNode(c) && !T.isExpressionWithTypeArguments(c)) { drop[i] = true; continue; }
      // The colon before an annotation.
      if (c.kind === K.ColonToken && kids0[i + 1] && T.isTypeNode(kids0[i + 1]) && !T.isExpressionWithTypeArguments(kids0[i + 1])) { drop[i] = true; continue; }
      // `?` on a parameter or a property, `!` on a property or a declaration.
      if (c.kind === K.QuestionToken && (T.isParameter(node) || T.isPropertyDeclaration(node))) { drop[i] = true; continue; }
      if (c.kind === K.ExclamationToken && (T.isPropertyDeclaration(node) || T.isVariableDeclaration(node))) { drop[i] = true; continue; }
      // `<T, U>` — the list and the brackets around it.
      if (isTypeArgList(c) && kids0[i - 1]?.kind === K.LessThanToken && kids0[i + 1]?.kind === K.GreaterThanToken) {
        drop[i - 1] = drop[i] = drop[i + 1] = true; continue;
      }
      // `type A` inside an import or export list, with the comma beside it.
      if ((T.isImportSpecifier(c) || T.isExportSpecifier(c)) && c.isTypeOnly) {
        drop[i] = true;
        if (kids0[i + 1]?.kind === K.CommaToken) drop[i + 1] = true;
        else if (kids0[i - 1]?.kind === K.CommaToken) drop[i - 1] = true;
        continue;
      }
      // private / protected / public / readonly / override on a class MEMBER.
      // On a constructor PARAMETER the same word is a parameter property and
      // emits an assignment, so there it stays.
      if (memberModifier(c) && node.kind === K.SyntaxList && node.parent && !T.isParameter(node.parent)) { drop[i] = true; continue; }
      // RULE.formatting: a statement's closing `;`. Written or left to the line
      // break, it is the same statement — the tree keeps the token when it is
      // there and has nothing when it is not, so `import { x } from 'y';` and
      // the same line without it printed differently. The pair set never wrote
      // a statement without one (0 of 3,112 variant files), and the D arm's
      // model output, written in the no-semicolon style half the time, was the
      // first sample to: audit §245. A `for (;;)` header's two are separators of
      // its slots and stay.
      if (c.kind === K.SemicolonToken && !T.isForStatement(node)) { drop[i] = true; continue; }
    }
    const parts = [];
    for (let i = 0; i < kids0.length; i++) {
      if (drop[i]) continue;
      const r = render(kids0[i], scope);
      if (r !== null) parts.push(r);
    }
    // A list every member of which was erased is nothing, and its parent skips
    // it — the same way it skips a list that was empty to begin with.
    if (node.kind === K.SyntaxList && parts.length === 0) return null;
    return parts.length ? `${kind}(${parts.join(',')})` : kind;
  };

  /**
   * A run of statements, with the two rules that act on a LIST rather than on a
   * node: a guard and a return are a conditional, and independent neighbours
   * sort.
   */
  function statements(stmts, scope) {
    const list = [...stmts].filter((s) => !typeOnly(s));
    const out = [];

    // A CHAIN OF MUTUALLY EXCLUSIVE GUARDS IS A SET, NOT A SEQUENCE.
    //
    // `if (f === 'in') return A; if (f === 'out') return B; return C;` runs
    // whichever guard matches, so the two can be written in either order —
    // which is what tasks/t-stock-list's p-04 exchanges. The rule below folds a
    // guard and the return after it into a ternary, and doing that first left
    // the FIRST guard beside a rendered string, where the reordering rule
    // cannot reach it: the two halves of the same transformation were being
    // absorbed by two rules that could not see each other.
    //
    // So a run of two or more such guards is rendered as a sorted set before
    // anything else looks at it. The exclusion is decided, not assumed: same
    // subject text, distinct literals, each guard returns. A repeated literal
    // is a chain where order DOES decide the answer, and it is left alone.
    for (let i = 0; i < list.length; i++) {
      const chain = [];
      let j = i;
      while (j < list.length) {
        const g = exclusiveGuard(list[j]);
        if (!g || (chain.length && g.subject !== chain[0].g.subject)) break;
        chain.push({ g, node: list[j] });
        j += 1;
      }
      if (chain.length < 2) continue;
      const literals = new Set(chain.map((c) => c.g.literal));
      if (literals.size !== chain.length) continue;
      const arms = chain.map((c) => {
        const then = T.isBlock(c.node.thenStatement) ? c.node.thenStatement.statements[0] : c.node.thenStatement;
        return `${JSON.stringify(c.g.literal)}=>${render(then.expression, scope)}`;
      }).sort();
      const subject = render(chain[0].node.expression.left, scope);
      const tail = list[j] && T.isReturnStatement(list[j]) ? render(list[j], scope) : '';
      list.splice(i, (tail ? j + 1 : j) - i, `guards(${subject}|${arms.join(',')}|${tail})`);
    }

    // A guard and the return after it are a ternary. §4.5-d names "a ternary
    // for an if", and the guard form is the one an author reaches for when the
    // expression is long.
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      const b = list[i + 1];
      if (typeof a === 'string') { out.push(a); continue; }
      if (b && typeof b !== 'string' && T.isIfStatement(a) && !a.elseStatement && T.isReturnStatement(b)) {
        const then = T.isBlock(a.thenStatement)
          ? (a.thenStatement.statements.length === 1 ? a.thenStatement.statements[0] : null)
          : a.thenStatement;
        if (then && T.isReturnStatement(then) && then.expression && b.expression) {
          // Built the same way as every other conditional, so the flip rule
          // reaches it: a guard is the negative form by construction.
          let gc = render(a.expression, scope);
          let ga = render(then.expression, scope);
          let gb = render(b.expression, scope);
          if (gc.startsWith('not(') && gc.endsWith(')')) { gc = gc.slice(4, -1); const t = ga; ga = gb; gb = t; }
          else {
            const gm = /^bin\((.*)!==(.*)\)$/.exec(gc);
            if (gm) { gc = `bin(${gm[1]}===${gm[2]})`; const t = ga; ga = gb; gb = t; }
          }
          out.push(`return cond(${gc}?${ga}:${gb})`);
          i += 1;
          continue;
        }
      }
      out.push(null); // placeholder, filled below
      out[out.length - 1] = { node: a };
    }

    // Anything not folded above goes through the reordering rule.
    const nodes = out.map((x) => (typeof x === 'string' ? null : x.node));
    const rendered = [];
    let run = [];
    const flush = () => {
      if (!run.length) return;
      rendered.push(...reorder(run, (nd) => render(nd, scope)));
      run = [];
    };
    for (const [i, x] of out.entries()) {
      if (typeof x === 'string') { flush(); rendered.push(x); continue; }
      run.push(nodes[i]);
    }
    flush();
    return rendered.join(';');
  }

  // --- independent-statement-reordering, at the TOP LEVEL --------------------
  //
  // Top-level declarations that do not call each other can be written in either
  // order, so they sort. A function declaration and a bound arrow assigned to a
  // const are one form, so both render as decl(name=fn(...)).
  // AN EXPORTED NAME IS NOT A BINDING THIS FILE MAY RENAME. It is part of the
  // module's interface: renaming it changes what an importer sees, so it is not
  // an alpha-renaming and the catalog's name stands. A top-level binding that is
  // NOT exported is internal — a component's <script setup> is all of that —
  // and renaming it together with every use, the template included, is exactly
  // the class §4.5-d names.
  const exported = (s) => (s.modifiers ?? []).some((m) => m.kind === T.SyntaxKind.ExportKeyword);

  // THE TOP-LEVEL BINDINGS, AND WHAT EACH WAS RENAMED TO.
  //
  // A component's template names the bindings its script declares —
  // @click="reverse" is the same binding the script calls reverse. So an
  // alpha-renaming in the script IS one in the template, and a judge that
  // normalized the two halves separately called renaming pairs different
  // because the template still carried the old name. `collect` is how a caller
  // asks for the map, to carry the renaming across.
  //
  // The canonical name is the digest of what the binding is bound to, the same
  // rule the locals use and for the same reason: a name that moved with its
  // position would fight every reordering.
  //
  // AN EXPORTED NAME IS LEFT ALONE. It is part of the module's interface:
  // renaming it changes what an importer sees, so it is not an alpha-renaming
  // and the catalog's name stands. A top-level binding that is NOT exported is
  // internal — a component's <script setup> is all of that — and renaming it
  // together with every use, the template included, is the class §4.5-d names.
  const topNames = new Map();
  {
    // ITERATED TO A FIXPOINT, for the reason the locals are. A binding's
    // canonical name is the digest of what it is bound to, and what it is bound
    // to may name another top-level binding — so the first pass renders the
    // initializer with the raw names and the next renders it with the names the
    // pass before assigned. Without this, `const out = flip(2)` and
    // `const out = bump(2)` give `out` two different canonical names although
    // the binding they call differs only by ITS name.
    const collectOnce = (scope) => {
      const round = new Map();
      const taken = new Map();
      // `name` is the declaration's name node, so a pattern at the top level is
      // reached by the same rule a pattern inside a function is.
      const bind = (st, name, init) => {
        if (exported(st)) return;
        const seed = init ? render(init, new Map(scope)) : 'uninitialised';
        const key = createHash('sha256').update(seed).digest('hex').slice(0, 8);
        const nth = taken.get(key) ?? 0;
        taken.set(key, nth + 1);
        const base = `t${key}${nth ? '_' + nth : ''}`;
        for (const [n, path] of patternBindings(name)) round.set(n, base + path);
      };
      for (const st of file.statements) {
        // RULE.types: a `declare function f` or an overload signature binds
        // nothing at run time. The rendering loop already skipped it; this loop
        // named it, so `f` was a renamed binding on one side and a free name on
        // the other.
        if (typeOnly(st)) continue;
        if (T.isFunctionDeclaration(st) && st.name) bind(st, st.name, st);
        if (T.isVariableStatement(st)) {
          for (const d of st.declarationList.declarations) bind(st, d.name, d.initializer);
        }
      }
      return round;
    };
    let scope = new Map();
    for (let i = 0; i < 8; i++) {
      const round = collectOnce(scope);
      let settled = round.size === scope.size;
      if (settled) for (const [k, v] of round) if (scope.get(k) !== v) { settled = false; break; }
      scope = round;
      if (settled) break;
    }
    for (const [k, v] of scope) topNames.set(k, v);
    if (collect) for (const [k, v] of topNames) collect.set(k, v);
  }

  const topName = (s, name) => (exported(s) ? name : (topNames.get(name) ?? name));

  const topScope = new Map(topNames);
  const topRender = (s) => {
    if (T.isFunctionDeclaration(s) && s.name) {
      return `decl(${topName(s, s.name.text)}=${render(s, new Map(topScope))})`;
    }
    if (T.isVariableStatement(s) && s.declarationList.declarations.length === 1) {
      const d = s.declarationList.declarations[0];
      if (T.isIdentifier(d.name) && d.initializer
          && (T.isArrowFunction(d.initializer) || T.isFunctionExpression(d.initializer))) {
        return `decl(${topName(s, d.name.text)}=${render(d.initializer, new Map(topScope))})`;
      }
    }
    return render(s, new Map(topScope));
  };

  // THE SAME RUN RULE AT THE TOP LEVEL. Sorting only the declarations left the
  // top level's other statements in source order, so two pieces of state
  // declared in the other order — `const items = ref(...)` beside
  // `const notes = ref(...)`, which is what a <script setup> is made of — came
  // back different although neither reads what the other writes. The rule that
  // answers this inside a function answers it here, and it answers it the same
  // way: a run of adjacent SIMPLE statements sorts, and anything that may do
  // anything is a barrier.
  const declarations = [];
  const restNodes = [];
  for (const s of file.statements) {
    if (typeOnly(s)) continue;
    const isDecl = T.isFunctionDeclaration(s)
      || (T.isVariableStatement(s) && s.declarationList.declarations.length === 1
        && s.declarationList.declarations[0].initializer
        && (T.isArrowFunction(s.declarationList.declarations[0].initializer)
          || T.isFunctionExpression(s.declarationList.declarations[0].initializer)));
    if (isDecl) declarations.push(topRender(s));
    else restNodes.push(s);
  }
  const rest = reorder(restNodes, topRender);
  declarations.sort();
  return [...rest, ...declarations].join(';\n');
}

/**
 * A single-file component, split into the parts a shared judge can read.
 *
 * §5.2-D asks for ONE judge, not one per framework. A .vue or .svelte file is
 * not TypeScript, and handing it to the TypeScript parser gives a parse of
 * something that is not a program — which is why four known-equivalent pairs in
 * component files came back different however the normalizer was improved.
 *
 * The split is the one every one of these formats already makes: a <script>
 * block that IS TypeScript, and markup that is not. The script is normalized as
 * a program. The markup is normalized as MARKUP — whitespace collapsed, so
 * formatting-and-comment-differences is absorbed there too — and compared as
 * text, because nothing in §4.5-d's four classes transforms a template and a
 * judge that guessed at one would be absorbing a class no task declares.
 *
 * That is the honest reach: a component file's SCRIPT gets the four classes,
 * and its markup gets the one of them a text comparison can carry.
 */
export function splitComponent(source, filename) {
  if (!/\.(vue|svelte)$/.test(filename)) return null;
  const scripts = [];
  const rest = source.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, (_m, body) => {
    scripts.push(body);
    return '\u0000script\u0000';
  });
  return { script: scripts.join('\n;\n'), markup: rest };
}

/** Replace whole-word occurrences of `from` with `to`, without a pattern. */
function renameWord(text, from, to) {
  const word = (c) => c !== undefined && /[A-Za-z0-9_$]/.test(c);
  const parts = text.split(from);
  if (parts.length === 1) return text;
  let out = parts[0];
  for (let i = 1; i < parts.length; i++) {
    const before = out[out.length - 1];
    const after = parts[i][0];
    out += (word(before) || word(after)) ? from : to;
    out += parts[i];
  }
  return out;
}

/** Markup, with the differences §4.5-d's formatting class covers taken out. */
export function normalizeMarkup(text, names = null) {
  let out = text;
  if (names) {
    // The script's renaming, applied to the template. Longest name first, so a
    // binding whose name is a prefix of another does not rewrite half of it,
    // and on word boundaries, so `items` does not rewrite `itemsLeft`.
    for (const [from, to] of [...names].sort((a, b) => b[0].length - a[0].length)) {
      // Split-and-join rather than a regular expression: a binding's name is a
      // literal here, and building a pattern out of it means escaping every
      // character a pattern gives a meaning to. The word-boundary work is done
      // by checking the characters either side instead.
      out = renameWord(out, from, to);
    }
  }
  return out
    // A comment is not markup.
    .replace(/<!--[\s\S]*?-->/g, '')
    // Whitespace between and inside tags is formatting. Collapsing it absorbs
    // "written across several lines instead of one", which is what
    // tasks/t-note-list's p-08 exchanges.
    // A LINE BREAK IS A REFLOW; A PLAIN SPACE MAY BE CONTENT. Whitespace that
    // contains a newline and sits against a tag boundary is the pretty-printer's
    // — a tag whose attributes were spread over lines, or text moved onto its
    // own line — and it goes. Whitespace WITHOUT a newline stays, because the
    // space in `<b>a</b> <i>b</i>` is between two words and deleting it would
    // call two different renderings one. This is the line tasks/t-note-list's
    // p-08 sits on: it reflows one button across six lines and changes nothing.
    .replace(/\s*\n\s*(?=[/]?>)/g, '')
    .replace(/(?<=>)\s*\n\s*/g, '')
    .replace(/\s*\n\s*(?=<)/g, '')
    // Whatever line breaks are left are inside a run of attributes, where they
    // separate one attribute from the next and a single space does as well.
    .replace(/>\s+</g, '><')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Whether a candidate is the reference under the declared transformations. */
export async function judge(candidate, reference, names = {}) {
  const ca = names.candidate ?? 'candidate.ts';
  const cb = names.reference ?? 'reference.ts';
  const sa = splitComponent(candidate, ca);
  const sb = splitComponent(reference, cb);
  if (sa && sb) {
    // A component file: the script through the normalizer, the markup through
    // the formatting rule AND the script's own renaming. A template names the
    // bindings its script declares — @click="reverse" is the binding the script
    // calls reverse — so an alpha-renaming in the script is one in the template,
    // and normalizing the two halves separately called four renaming pairs
    // different because the template still carried the old name.
    //
    // The halves are kept apart in the report so a reader can see which one
    // differed.
    const namesA = new Map();
    const namesB = new Map();
    const scriptA = await normalize(sa.script, 'component.ts', namesA);
    const scriptB = await normalize(sb.script, 'component.ts', namesB);
    const markupA = normalizeMarkup(sa.markup, namesA);
    const markupB = normalizeMarkup(sb.markup, namesB);
    return {
      equivalent: scriptA === scriptB && markupA === markupB,
      candidate: `script:${scriptA}\nmarkup:${markupA}`,
      reference: `script:${scriptB}\nmarkup:${markupB}`,
    };
  }
  const a = await normalize(candidate, ca);
  const b = await normalize(reference, cb);
  return { equivalent: a === b, candidate: a, reference: b };
}

// ---- as a command ---------------------------------------------------------------

// RUN AS A COMMAND, AND NOT WHEN IMPORTED. Testing process.argv[1] against the
// file NAME fires when any tool whose own name ends the same way imports this
// — and tools/check-judge.mjs does. The comparison is against this module s
// own URL, which is the only thing that distinguishes being run from being
// read.
const RUN_AS_COMMAND = process.argv[1]
  && import.meta.url === new URL(`file:///${process.argv[1].split(String.fromCharCode(92)).join('/')}`).href;

if (RUN_AS_COMMAND) {
  const args = process.argv.slice(2);
  const files = args.filter((a) => !a.startsWith('--'));
  if (files.length !== 2) {
    console.error('usage: node tools/judge.mjs <candidate.ts> <reference.ts> [--why]');
    process.exit(2);
  }
  const [c, r] = files;
  const verdict = await judge(readFileSync(c, 'utf8'), readFileSync(r, 'utf8'), { candidate: c, reference: r });
  console.log(`judge@${VERSION}: ${verdict.equivalent ? 'EQUIVALENT' : 'NOT EQUIVALENT'}`);
  if (args.includes('--why') && !verdict.equivalent) {
    const a = verdict.candidate.split('\n');
    const b = verdict.reference.split('\n');
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if (a[i] !== b[i]) {
        console.log(`  first difference at normalized line ${i + 1}:`);
        console.log(`    candidate: ${(a[i] ?? '(nothing)').slice(0, 200)}`);
        console.log(`    reference: ${(b[i] ?? '(nothing)').slice(0, 200)}`);
        break;
      }
    }
  }
  process.exit(verdict.equivalent ? 0 : 1);
}
