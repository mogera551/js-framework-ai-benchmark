#!/usr/bin/env node
// Validate AOI run traces against the frozen schema (schema/aoi-trace-0.6.schema.json).
//
// Stage 3 of the roadmap (AOI-spec-0.6.md §12) needs the harness to reject a
// trace that is not a trace of the frozen schema, and §2.2 makes that decidable:
// an event carries its type and exactly the payload fields its row names.
//
// This is a dependency-free validator for the JSON Schema subset the frozen
// schema uses. It FAILS CLOSED: if the schema ever uses a keyword this file
// does not implement, validation aborts rather than passing the document. That
// way a later schema cannot be silently under-checked.
//
//   node tools/validate-trace.mjs <trace.json> [more.json ...]
//   node tools/validate-trace.mjs --schema <schema.json> <trace.json>
//
// Exit status: 0 when every input validates, 1 when any does not, 2 on a usage
// or schema-support error.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const DEFAULT_SCHEMA = join(HERE, '..', 'schema', 'aoi-trace-0.6.schema.json');

const SUPPORTED = new Set([
  '$schema', '$id', '$defs', '$ref', 'title', 'description',
  'type', 'const', 'enum', 'required', 'properties', 'additionalProperties',
  'items', 'oneOf', 'minimum', 'minItems'
]);

function assertSupported(node, path) {
  if (node === null || typeof node !== 'object' || Array.isArray(node)) return;
  for (const key of Object.keys(node)) {
    if (!SUPPORTED.has(key)) {
      throw new Error(`schema uses unsupported keyword "${key}" at ${path} — refusing to validate`);
    }
  }
  for (const [k, v] of Object.entries(node)) {
    if (k === 'properties' || k === '$defs') {
      for (const [pk, pv] of Object.entries(v)) assertSupported(pv, `${path}/${k}/${pk}`);
    } else if (k === 'items') {
      assertSupported(v, `${path}/items`);
    } else if (k === 'oneOf') {
      v.forEach((sub, i) => assertSupported(sub, `${path}/oneOf/${i}`));
    } else if (k === 'additionalProperties' && typeof v === 'object') {
      assertSupported(v, `${path}/additionalProperties`);
    }
  }
}

const kindOf = (v) => Array.isArray(v) ? 'array'
  : v === null ? 'null'
  : Number.isInteger(v) ? 'integer'
  : typeof v;

function deref(ref, root) {
  if (!ref.startsWith('#/')) throw new Error(`unsupported $ref form "${ref}"`);
  return ref.slice(2).split('/').reduce((o, k) => {
    if (o === undefined) throw new Error(`$ref "${ref}" does not resolve`);
    return o[k];
  }, root);
}

function validate(value, schema, path, root, errors) {
  if (schema === true || schema === undefined) return;
  if (schema === false) { errors.push(`${path}: schema forbids any value here`); return; }
  if (schema.$ref) return validate(value, deref(schema.$ref, root), path, root, errors);

  if ('const' in schema && value !== schema.const) {
    errors.push(`${path}: expected ${JSON.stringify(schema.const)}, got ${JSON.stringify(value)}`);
  }
  if (schema.enum && !schema.enum.includes(value)) {
    errors.push(`${path}: ${JSON.stringify(value)} is not one of ${JSON.stringify(schema.enum)}`);
  }
  if (schema.type) {
    const t = kindOf(value);
    const ok = schema.type === 'number' ? (t === 'number' || t === 'integer') : schema.type === t;
    if (!ok) errors.push(`${path}: expected ${schema.type}, got ${t}`);
  }
  if (typeof schema.minimum === 'number' && typeof value === 'number' && value < schema.minimum) {
    errors.push(`${path}: ${value} is below the minimum ${schema.minimum}`);
  }

  if (schema.oneOf) {
    const matched = schema.oneOf.filter((sub) => {
      const probe = [];
      validate(value, sub, path, root, probe);
      return probe.length === 0;
    });
    if (matched.length !== 1) {
      const hint = (value && typeof value === 'object' && 'type' in value) ? ` (type "${value.type}")` : '';
      errors.push(`${path}: matched ${matched.length} of ${schema.oneOf.length} alternatives${hint}, need exactly one`);
    }
    return;
  }

  if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const req of schema.required || []) {
      if (!(req in value)) errors.push(`${path}: missing required property "${req}"`);
    }
    if (schema.additionalProperties === false) {
      for (const key of Object.keys(value)) {
        if (!(schema.properties && key in schema.properties)) {
          errors.push(`${path}: property "${key}" is not defined by the schema`);
        }
      }
    }
    for (const [key, sub] of Object.entries(schema.properties || {})) {
      if (key in value) validate(value[key], sub, `${path}.${key}`, root, errors);
    }
  }

  if (Array.isArray(value) && typeof schema.minItems === 'number' && value.length < schema.minItems) {
    errors.push(`${path}: has ${value.length} items, fewer than the minimum ${schema.minItems}`);
  }

  if (Array.isArray(value) && schema.items) {
    value.forEach((el, i) => validate(el, schema.items, `${path}[${i}]`, root, errors));
  }
}

function main(argv) {
  let schemaPath = DEFAULT_SCHEMA;
  const inputs = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--schema') { schemaPath = argv[++i]; continue; }
    inputs.push(argv[i]);
  }
  if (!inputs.length) {
    console.error('usage: node tools/validate-trace.mjs [--schema <schema.json>] <trace.json> ...');
    return 2;
  }

  let schema;
  try {
    schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
    assertSupported(schema, '#');
  } catch (e) {
    console.error(`schema ${schemaPath}: ${e.message}`);
    return 2;
  }

  let bad = 0;
  for (const file of inputs) {
    let doc;
    try {
      doc = JSON.parse(readFileSync(file, 'utf8'));
    } catch (e) {
      console.log(`INVALID ${file}\n  not JSON: ${e.message}`);
      bad++;
      continue;
    }
    const errors = [];
    try {
      validate(doc, schema, '$', schema, errors);
    } catch (e) {
      console.error(`${file}: ${e.message}`);
      return 2;
    }
    if (errors.length) {
      bad++;
      console.log(`INVALID ${file}  (${errors.length})`);
      for (const e of errors) console.log(`  ${e}`);
    } else {
      console.log(`VALID   ${file}`);
    }
  }
  return bad ? 1 : 0;
}

process.exit(main(process.argv.slice(2)));
