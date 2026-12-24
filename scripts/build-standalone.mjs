#!/usr/bin/env node
/**
 * Builds a single, 100% self-contained offline MASK-ON.html file that opens
 * directly via double-click (file://) on macOS, Windows, Linux, or Chromebook
 * with zero Gatekeeper/SmartScreen warnings, zero server, and full PDF export.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

// Live mutable ESM bindings hoisted to the shared IIFE outer scope
const LIVE_BINDINGS = new Map([
  ['data.js', new Set(['gameData'])],
  ['state.js', new Set(['state'])],
]);

function normalizeId(filePath) {
  return path.relative(ROOT, filePath).split(path.sep).join('/');
}

function escapeInlineScript(code) {
  return code
    .replace(/<\/(script)/gi, '<\\/$1')
    .replace(/<!--/g, '<\\!--');
}

function parseImportSpecifiers(specBlock) {
  return specBlock
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const m = part.match(/^([A-Za-z0-9_$]+)(?:\s+as\s+([A-Za-z0-9_$]+))?$/);
      if (!m) throw new Error(`Unsupported import specifier: "${part}"`);
      return { imported: m[1], local: m[2] || m[1] };
    });
}

function collectModules(entryRelPath) {
  const ordered = [];
  const visited = new Set();

  function visit(relPath) {
    const absPath = path.resolve(ROOT, relPath);
    const id = normalizeId(absPath);
    if (visited.has(id)) return;
    visited.add(id);

    const source = fs.readFileSync(absPath, 'utf8');
    const importRegex = /^import\s*\{([\s\S]*?)\}\s*from\s*['"]([^'"]+)['"]\s*;?/gm;
    let match;
    while ((match = importRegex.exec(source)) !== null) {
      const depAbs = path.resolve(path.dirname(absPath), match[2]);
      visit(normalizeId(depAbs));
    }
    ordered.push({ id, absPath, source });
  }

  visit(entryRelPath);
  return ordered;
}

function transformModule(mod) {
  const liveExports = LIVE_BINDINGS.get(mod.id) || new Set();
  const exportedNames = new Set();
  let code = mod.source;

  // 1. Rewrite named imports: import { a, b as c } from './x.js';
  code = code.replace(
    /^import\s*\{([\s\S]*?)\}\s*from\s*['"]([^'"]+)['"]\s*;?/gm,
    (_, specBlock, relTarget) => {
      const depAbs = path.resolve(path.dirname(mod.absPath), relTarget);
      const depId = normalizeId(depAbs);
      const depLive = LIVE_BINDINGS.get(depId) || new Set();
      const specs = parseImportSpecifiers(specBlock);

      const regular = [];
      const aliasedLive = [];
      for (const s of specs) {
        if (depLive.has(s.imported)) {
          if (s.local !== s.imported) {
            // Preserve live getter access for aliased live binding if needed
            aliasedLive.push(`const ${s.local} = __require(${JSON.stringify(depId)}).${s.imported};`);
          }
          // Non-aliased live bindings read the hoisted outer `let` directly
        } else {
          regular.push(s.imported === s.local ? s.imported : `${s.imported}: ${s.local}`);
        }
      }

      const lines = [];
      if (regular.length) {
        lines.push(`const { ${regular.join(', ')} } = __require(${JSON.stringify(depId)});`);
      } else {
        lines.push(`__require(${JSON.stringify(depId)});`);
      }
      if (aliasedLive.length) lines.push(...aliasedLive);
      return lines.join('\n');
    },
  );

  // 2. Rewrite `export async function name` / `export function name`
  code = code.replace(/^export\s+(async\s+)?function\s+([A-Za-z0-9_$]+)/gm, (_, asyncKw, name) => {
    exportedNames.add(name);
    return `${asyncKw || ''}function ${name}`;
  });

  // 3. Rewrite `export const|let|var name`
  code = code.replace(/^export\s+(const|let|var)\s+([A-Za-z0-9_$]+)/gm, (_, kind, name) => {
    exportedNames.add(name);
    if (liveExports.has(name)) {
      // Assign to the outer hoisted live binding instead of shadowing it
      return name;
    }
    return `${kind} ${name}`;
  });

  // 4. Rewrite `export { a, b as c };`
  code = code.replace(/^export\s*\{([\s\S]*?)\}\s*;?/gm, (_, specBlock) => {
    const specs = parseImportSpecifiers(specBlock);
    for (const s of specs) exportedNames.add(s.local === s.imported ? s.imported : `${s.imported}:${s.local}`);
    return '';
  });

  // Ensure no unhandled `import` or `export` statements remain
  if (/^\s*(import|export)\b/m.test(code)) {
    const badLine = code.split('\n').find((l) => /^\s*(import|export)\b/.test(l));
    throw new Error(`Unhandled ESM statement in ${mod.id}: ${badLine}`);
  }

  // Emit getter exports so all references see live values
  const exportDefs = [];
  for (const entry of exportedNames) {
    const [localName, exportName] = entry.includes(':') ? entry.split(':') : [entry, entry];
    exportDefs.push(`Object.defineProperty(__exports, ${JSON.stringify(exportName)}, { enumerable: true, get: () => ${localName} });`);
  }

  return `  __modules[${JSON.stringify(mod.id)}] = function(__exports, __require) {\n${code}\n${exportDefs.join('\n')}\n  };`;
}

function buildBundle() {
  const modules = collectModules('app.js');
  const wrapped = modules.map(transformModule).join('\n\n');

  const bundleJs = `(function() {
  'use strict';
  let gameData = null;
  let state = null;
  const __modules = Object.create(null);
  const __cache = Object.create(null);

  function __require(id) {
    if (__cache[id]) return __cache[id];
    const factory = __modules[id];
    if (!factory) throw new Error('Missing bundled module: ' + id);
    const exportsObj = {};
    __cache[id] = exportsObj;
    factory(exportsObj, __require);
    return exportsObj;
  }

${wrapped}

  __require("app.js");
})();`;

  // Syntax-verify the generated JavaScript bundle before writing HTML!
  new Function(bundleJs);
  return { bundleJs, moduleCount: modules.length };
}

function buildStandaloneHtml() {
  const htmlSrc = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const cssSrc = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
  const iconSvg = fs.readFileSync(path.join(ROOT, 'icons/icon.svg'), 'utf8');
  const gameDataJson = fs.readFileSync(path.join(ROOT, 'masks_game_data.json'), 'utf8');
  const pdfLibJs = fs.readFileSync(path.join(ROOT, 'vendor/pdf/pdf-lib.min.js'), 'utf8');
  const fontkitJs = fs.readFileSync(path.join(ROOT, 'vendor/pdf/fontkit.umd.min.js'), 'utf8');
  const fontBase64 = fs.readFileSync(path.join(ROOT, 'vendor/pdf/DejaVuSans.ttf')).toString('base64');

  const { bundleJs, moduleCount } = buildBundle();

  let out = htmlSrc;

  // Strip external PWA manifest & touch icon links in single-file bundle, inline SVG favicon
  out = out.replace(/\s*<link\s+rel="manifest"[^>]*\/>/g, '');
  out = out.replace(/\s*<link\s+rel="apple-touch-icon"[^>]*\/>/g, '');
  const dataFavicon = `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${Buffer.from(iconSvg, 'utf8').toString('base64')}" />`;
  out = out.replace(/<link\s+rel="icon"[^>]*\/>/, () => dataFavicon);

  // Replace external stylesheet with inline <style> (callback avoids $& / $' expansion)
  const inlineStyle = `<style>\n${cssSrc.replace(/<\/style>/gi, '<\\/style>')}\n</style>`;
  out = out.replace(
    /<link\s+rel="stylesheet"\s+href="styles\.css[^"]*"\s*\/>/,
    () => inlineStyle,
  );

  // Remove the file:// warning banner & inline check script (standalone works natively over file://)
  out = out.replace(
    /\s*<div id="fileProtocolBanner"[\s\S]*?<\/script>/,
    '',
  );

  // Replace external vendor scripts + module app script with self-contained inline scripts
  const embeddedScripts = [
    `<script>window.__MASK_ON_EMBEDDED_GAME_DATA__ = ${escapeInlineScript(gameDataJson)};</script>`,
    `<script>window.__MASK_ON_EMBEDDED_FONT_BASE64__ = "${fontBase64}";</script>`,
    `<script>\n${escapeInlineScript(pdfLibJs)}\n</script>`,
    `<script>\n${escapeInlineScript(fontkitJs)}\n</script>`,
    `<script>\n${escapeInlineScript(bundleJs)}\n</script>`,
  ].join('\n    ');

  const scriptBlockRegex = /<script src="vendor\/pdf\/pdf-lib\.min\.js"><\/script>\s*<script src="vendor\/pdf\/fontkit\.umd\.min\.js"><\/script>\s*<script type="module" src="app\.js[^"]*"><\/script>/;
  if (!scriptBlockRegex.test(out)) {
    throw new Error('Could not find vendor/app script block in index.html');
  }
  out = out.replace(scriptBlockRegex, () => embeddedScripts);

  const outputPath = path.join(ROOT, 'MASK-ON.html');
  fs.writeFileSync(outputPath, out, 'utf8');

  const sizeMb = (Buffer.byteLength(out, 'utf8') / (1024 * 1024)).toFixed(2);
  console.log(`Built ${path.basename(outputPath)} (${sizeMb} MB, ${moduleCount} modules bundled, syntax verified).`);
}

buildStandaloneHtml();
