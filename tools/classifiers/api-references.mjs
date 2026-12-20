// The denominator of F's micro rate (§6.2's "per-API rate"; audit §309, decision 1):
// the references an artifact's scripts make to its framework's API — every
// identifier, in a value or a type position, that names something the file
// imports from one of the framework's packages, and every one that is an ambient
// name of the framework (svelte's runes, vue's compiler macros). The import
// declarations themselves are not references. Templates are not read, so a
// template-heavy framework's denominator is the smaller, which the view discloses.
import { ts, nodes, sourcesOf } from './lib/sources.mjs';
import { rules, ownModule } from './f-classifier.mjs';

export function apiReferences({ framework: fw, files, excluded = new Set(), root }) {
  const { rules: r } = rules(root);
  const ambient = r.ambient[fw] ? new RegExp(r.ambient[fw]) : null;
  const read = new Map([...files].filter(([p]) => p.startsWith('src/') && !excluded.has(p)));
  const { scripts } = sourcesOf(read);
  let n = 0;
  for (const s of scripts) {
    const local = new Set();
    for (const st of s.sf.statements) {
      if (!ts.isImportDeclaration(st) || !ts.isStringLiteral(st.moduleSpecifier) || !ownModule(r, fw, st.moduleSpecifier.text)) continue;
      const c = st.importClause;
      if (c?.name) local.add(c.name.text);
      if (c?.namedBindings && ts.isNamespaceImport(c.namedBindings)) local.add(c.namedBindings.name.text);
      if (c?.namedBindings && ts.isNamedImports(c.namedBindings)) for (const e of c.namedBindings.elements) local.add(e.name.text);
    }
    for (const node of nodes(s.sf)) {
      if (!ts.isIdentifier(node)) continue;
      let inImport = false;
      for (let p = node.parent; p; p = p.parent) if (ts.isImportDeclaration(p)) { inImport = true; break; }
      if (inImport) continue;
      // A property name after a dot is not a reference to an import or an
      // ambient name (x.$state); the object before it is counted on its own.
      if (ts.isPropertyAccessExpression(node.parent) && node.parent.name === node) continue;
      // Nor is the name a property, a member or a qualified name's right side
      // declares or reaches ({ $state: 1 }, class { data() {} }, React.ReactNode).
      const p = node.parent;
      if (p && p.name === node && (ts.isPropertyAssignment(p) || ts.isPropertyDeclaration(p) || ts.isMethodDeclaration(p) || ts.isPropertySignature(p) || ts.isMethodSignature(p) || ts.isGetAccessor(p) || ts.isSetAccessor(p) || ts.isEnumMember(p))) continue;
      if (p && ts.isQualifiedName(p) && p.right === node) continue;
      if (local.has(node.text) || (ambient && ambient.test(node.text))) n += 1;
    }
  }
  return n;
}
