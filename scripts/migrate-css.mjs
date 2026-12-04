import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

const cssFiles = {
  style: path.join(root, 'public/assets/css/style.css'),
  network: path.join(root, 'public/assets/css/network.css'),
  article: path.join(root, 'public/assets/css/article.css'),
  library: path.join(root, 'public/assets/css/laal-pathagar.css'),
  admin: path.join(root, 'public/assets/css/admin.css')
};

console.log('Reading files...');
const contents = {};
for (const [key, p] of Object.entries(cssFiles)) {
  contents[key] = fs.readFileSync(p, 'utf8');
  console.log(`- ${key}: ${contents[key].length} bytes`);
}

// 1. Extract all :root and [data-theme="dark"] variables
const rootVars = new Map();
const darkVars = new Map();

for (const [key, css] of Object.entries(contents)) {
  const rootMatches = css.match(/:root\s*\{[^}]*\}/g) || [];
  for (const block of rootMatches) {
    const inner = block.replace(/^:root\s*\{/, '').replace(/\}$/, '');
    const decls = inner.split(';');
    for (const d of decls) {
      const idx = d.indexOf(':');
      if (idx !== -1) {
        const prop = d.slice(0, idx).trim();
        const val = d.slice(idx + 1).trim();
        if (prop.startsWith('--') && !rootVars.has(prop)) {
          rootVars.set(prop, val);
        }
      }
    }
  }

  const darkMatches = css.match(/\[data-theme=["']dark["']\]\s*\{[^}]*\}/g) || [];
  for (const block of darkMatches) {
    const inner = block.replace(/^\[data-theme=["']dark["']\]\s*\{/, '').replace(/\}$/, '');
    const decls = inner.split(';');
    for (const d of decls) {
      const idx = d.indexOf(':');
      if (idx !== -1) {
        const prop = d.slice(0, idx).trim();
        const val = d.slice(idx + 1).trim();
        if (prop.startsWith('--') && !darkVars.has(prop)) {
          darkVars.set(prop, val);
        }
      }
    }
  }
}

console.log(`Found ${rootVars.size} root variables, ${darkVars.size} dark variables.`);

// Clean a CSS file:
// - remove @charset
// - remove @import url(...)
// - remove :root blocks
// - remove [data-theme="dark"] blocks
// - remove duplicate @keyframes if needed
function cleanCss(css) {
  let cleaned = css;
  cleaned = cleaned.replace(/@charset\s+["'][^"']+["'];?\s*/gi, '');
  cleaned = cleaned.replace(/@import\s+url\([^)]+\);?\s*/gi, '');
  cleaned = cleaned.replace(/:root\s*\{[^}]*\}\s*/g, '');
  cleaned = cleaned.replace(/\[data-theme=["']dark["']\]\s*\{[^}]*\}\s*/g, '');
  return cleaned.trim();
}

// Ensure app/styles directory exists
const stylesDir = path.join(root, 'app/styles');
fs.mkdirSync(stylesDir, { recursive: true });

// Write variables.css
let varCss = `/* ── Unified Design Variables for The Way ──────────────────── */\n:root {\n`;
for (const [k, v] of rootVars.entries()) {
  varCss += `  ${k}: ${v};\n`;
}
varCss += `}\n\n[data-theme="dark"] {\n`;
for (const [k, v] of darkVars.entries()) {
  varCss += `  ${k}: ${v};\n`;
}
varCss += `}\n`;
fs.writeFileSync(path.join(stylesDir, 'variables.css'), varCss, 'utf8');

// Write each component stylesheet wrapped in @layer components
for (const [key, raw] of Object.entries(contents)) {
  const cleaned = cleanCss(raw);
  
  // Separate @keyframes from regular rules because @keyframes inside @layer components
  // can cause issues in older CSS parsers, though modern CSS supports it.
  const keyframes = [];
  const withoutKf = cleaned.replace(/@keyframes\s+[\w-]+\s*\{[\s\S]*?\}\s*\}/g, (match) => {
    keyframes.push(match);
    return '';
  });

  const targetName = key === 'style' ? 'layout.css' :
                     key === 'network' ? 'network.css' :
                     key === 'article' ? 'article.css' :
                     key === 'library' ? 'library.css' :
                     'admin.css';

  let output = `/* ── ${targetName} (Migrated to Tailwind Layer Components) ── */\n\n`;
  if (keyframes.length > 0) {
    output += keyframes.join('\n\n') + '\n\n';
  }
  output += `@layer components {\n${withoutKf}\n}\n`;

  fs.writeFileSync(path.join(stylesDir, targetName), output, 'utf8');
  console.log(`Wrote app/styles/${targetName}`);
}

console.log('All modular stylesheets written successfully!');
