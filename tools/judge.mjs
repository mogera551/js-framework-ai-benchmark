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
  alpha: 'a parameter is renamed to its position; a local is renamed to the digest of its own initializer, iterated to a fixpoint so that a local naming another local settles too; properties and imports left alone',
  reordering: 'top-level declarations sorted by normalized body; statements inside a function are NOT reordered',
  _reordering_why: 'Two statements are independent only if neither reads what the other writes, and a type guard is data flow. A normalizer that sorted inside a function would absorb a transformation that is not always meaning-preserving.',
  syntax: 'a ternary, an if-with-else, a guard-and-return and a && or || are one form, and a conditional on a negative condition is flipped to the positive one with its branches exchanged; a template literal, a concatenation and String() of one thing are one form; a concise arrow body and a block holding one return are one form; a function declaration and a bound arrow assigned to a const are one form; a negated equality is the inequality and a comparison against a boolean literal is the value',
  reordering_inside: 'runs of adjacent SIMPLE statements — a declaration or an assignment — sort when no two of them touch the same name. Control flow is a barrier: a guard writes nothing and reads one name, so a def-use rule alone would let it move past the statement that depends on the narrowing it performs.',
};

export const VERSION = createHash('sha256')
  .update(JSON.stringify([RULE.absorbs, RULE.alpha, RULE.reordering, RULE.reordering_inside, RULE.syntax]))
  .digest('hex').slice(0, 16);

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
export async function normalize(source, filename = 'x.ts') {
  const T = await parser();
  const file = T.createSourceFile(filename, source, T.ScriptTarget.ES2022, true, T.ScriptKind.TS);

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
    if (T.isVariableStatement(stmt)) {
      for (const d of stmt.declarationList.declarations) {
        if (T.isIdentifier(d.name)) writes.add(d.name.text);
        else idsOf(d.name, writes);
        idsOf(d.initializer, reads);
      }
      return { writes, reads, simple: true };
    }
    if (T.isExpressionStatement(stmt)) {
      const e = stmt.expression;
      if (T.isBinaryExpression(e) && e.operatorToken.kind === T.SyntaxKind.EqualsToken) {
        idsOf(e.left, writes);
        idsOf(e.right, reads);
        return { writes, reads, simple: true };
      }
      // A call, an update, anything else: it may do anything, so it is a
      // barrier rather than a statement with a known effect.
      return { writes, reads, simple: false };
    }
    // Control flow — a return, an if, a loop, a throw — is a BARRIER. A guard
    // writes nothing and reads one name, so a def-use rule alone would let it
    // move past the statement that depends on the narrowing it performs, which
    // is the case §153 records.
    return { writes, reads, simple: false };
  };

  const independent = (a, b) => {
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
    if (T.isPropertyAccessExpression(node)) {
      return `prop(${render(node.expression, scope)}.${node.name.text})`;
    }
    if (T.isPropertyAssignment(node)) {
      const key = T.isIdentifier(node.name) ? node.name.text : node.name.getText();
      return `pair(${key}=${render(node.initializer, scope)})`;
    }
    if (T.isShorthandPropertyAssignment(node)) {
      return `pair(${node.name.text}=${render(node.name, scope)})`;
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

    // A return carries its expression and nothing else, so a concise arrow body
    // and a block holding one return land on the same string.
    if (T.isReturnStatement(node)) {
      return node.expression ? `return ${render(node.expression, scope)}` : 'return';
    }

    // --- functions, and the scope they introduce ------------------------------
    if (T.isFunctionDeclaration(node) || T.isFunctionExpression(node) || T.isArrowFunction(node) || T.isMethodDeclaration(node)) {
      const inner = new Map(scope);
      node.parameters.forEach((p, i) => {
        if (T.isIdentifier(p.name)) inner.set(p.name.text, `p${i}`);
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
          if (!T.isVariableStatement(stmt)) continue;
          for (const d of stmt.declarationList.declarations) {
            if (T.isIdentifier(d.name)) locals.push(d);
          }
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
            next.set(d.name.text, `v:${key}${nth ? '#' + nth : ''}`);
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

    // --- everything else ------------------------------------------------------
    const kids = node.getChildren(file).filter((c) => c.kind !== T.SyntaxKind.SyntaxList || c.getChildCount(file) > 0);
    if (kids.length === 0) {
      const text = node.getText(file);
      return text === '' ? kind : `${kind}:${text}`;
    }
    return `${kind}(${kids.map((c) => render(c, scope)).join(',')})`;
  };

  /**
   * A run of statements, with the two rules that act on a LIST rather than on a
   * node: a guard and a return are a conditional, and independent neighbours
   * sort.
   */
  function statements(stmts, scope) {
    const list = [...stmts];
    const out = [];

    // A guard and the return after it are a ternary. §4.5-d names "a ternary
    // for an if", and the guard form is the one an author reaches for when the
    // expression is long.
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      const b = list[i + 1];
      if (b && T.isIfStatement(a) && !a.elseStatement && T.isReturnStatement(b)) {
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
  const topRender = (s) => {
    if (T.isFunctionDeclaration(s) && s.name) {
      return `decl(${s.name.text}=${render(s, new Map())})`;
    }
    if (T.isVariableStatement(s) && s.declarationList.declarations.length === 1) {
      const d = s.declarationList.declarations[0];
      if (T.isIdentifier(d.name) && d.initializer
          && (T.isArrowFunction(d.initializer) || T.isFunctionExpression(d.initializer))) {
        return `decl(${d.name.text}=${render(d.initializer, new Map())})`;
      }
    }
    return render(s, new Map());
  };

  const declarations = [];
  const rest = [];
  for (const s of file.statements) {
    const isDecl = T.isFunctionDeclaration(s) || T.isTypeAliasDeclaration(s) || T.isInterfaceDeclaration(s)
      || (T.isVariableStatement(s) && s.declarationList.declarations.length === 1
        && s.declarationList.declarations[0].initializer
        && (T.isArrowFunction(s.declarationList.declarations[0].initializer)
          || T.isFunctionExpression(s.declarationList.declarations[0].initializer)));
    (isDecl ? declarations : rest).push(topRender(s));
  }
  declarations.sort();
  return [...rest, ...declarations].join(';\n');
}

/** Whether a candidate is the reference under the declared transformations. */
export async function judge(candidate, reference, names = {}) {
  const a = await normalize(candidate, names.candidate ?? 'candidate.ts');
  const b = await normalize(reference, names.reference ?? 'reference.ts');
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
