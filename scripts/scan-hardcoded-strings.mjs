#!/usr/bin/env node
/**
 * Heuristic guard against untranslated UI copy: flags bare JSX text nodes
 * (letters, not a {t(...)} expression) in screens/components. Allow-listed:
 * the dev gallery, brand words, and language names.
 *
 * Usage: node scripts/scan-hardcoded-strings.mjs   (exit 1 if any found)
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOTS = ['src/app', 'src/components'];
const ALLOW = [/dev\/components\.tsx$/];
const ALLOW_WORDS = new Set(['CoboPhone', 'Cobo', 'Phone', 'Español', 'English', 'WhatsApp']);
// JSX text between tags that contains 2+ letters (incl. accents) and no braces.
const JSX_TEXT = />\s*([A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ ',.!?¿¡-]{2,})\s*</g;

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (p.endsWith('.tsx')) out.push(p);
  }
  return out;
}

let findings = 0;
for (const root of ROOTS) {
  for (const file of walk(root)) {
    if (ALLOW.some((re) => re.test(file))) continue;
    const lines = readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, i) => {
      let m;
      JSX_TEXT.lastIndex = 0;
      while ((m = JSX_TEXT.exec(line))) {
        const text = m[1].trim();
        if (!text || ALLOW_WORDS.has(text)) continue;
        if (/^[A-Za-z]+\(/.test(text)) continue; // looks like a call
        console.log(`${file}:${i + 1}  "${text}"`);
        findings += 1;
      }
    });
  }
}

if (findings > 0) {
  console.error(`\n${findings} possible hardcoded string(s) found. Route them through t().`);
  process.exit(1);
}
console.log('No hardcoded UI strings found.');
