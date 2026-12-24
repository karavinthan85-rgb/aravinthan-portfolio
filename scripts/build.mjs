import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const rawBase = (process.env.VITE_BASE_PATH || '/').trim() || '/';
const basePath = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

copyRecursive(path.join(rootDir, 'src'), path.join(distDir, 'src'));
copyRecursive(path.join(rootDir, 'public'), distDir);
fs.copyFileSync(path.join(rootDir, 'styles.css'), path.join(distDir, 'styles.css'));

const rawIndex = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const builtIndex = rawIndex
  .replace(
    '<link rel="stylesheet" href="./styles.css" />',
    () =>
      `<script>window.__APP_BASE_PATH__ = ${JSON.stringify(basePath)};</script>\n    <link rel="stylesheet" href="${basePath}styles.css" />`,
  )
  .replace(
    '<script type="module" src="./src/main.mjs"></script>',
    () => `<script type="module" src="${basePath}src/main.mjs"></script>`,
  );

fs.writeFileSync(path.join(distDir, 'index.html'), builtIndex, 'utf8');

// Build a self-contained single-file HTML preview bundle (inlining CSS & ES modules cleanly)
const moduleOrder = [
  'src/lib/html.mjs',
  'src/lib/assets.mjs',
  'src/data/portfolio.mjs',
  'src/lib/enquiry.mjs',
  'src/components/icons.mjs',
  'src/components/photoSlot.mjs',
  'src/components/scrollManager.mjs',
  'src/components/layout.mjs',
  'src/pages/home.mjs',
  'src/pages/journey.mjs',
  'src/pages/achievements.mjs',
  'src/pages/projects.mjs',
  'src/pages/classes.mjs',
  'src/app.mjs',
  'src/main.mjs',
];

const bundledJs = moduleOrder
  .map((relPath) => {
    const code = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
    return code
      .replace(/^import[\s\S]*?from\s+['"][^'"]+['"];\s*$/gm, '')
      .replace(/^export\s+(?=(?:async\s+)?(?:const|let|var|function|class)\b)/gm, '');
  })
  .join('\n\n');

const rawCss = fs.readFileSync(path.join(rootDir, 'styles.css'), 'utf8');
const standaloneHtml = rawIndex
  .replace(
    '<link rel="stylesheet" href="./styles.css" />',
    () =>
      `<style>\n${rawCss}\n</style>\n    <script>window.__APP_USE_HASH__ = true; window.__APP_BASE_PATH__ = './';</script>`,
  )
  .replace(
    '<script type="module" src="./src/main.mjs"></script>',
    () => `<script>\n(() => {\n${bundledJs}\n})();\n</script>`,
  );

fs.writeFileSync(path.join(distDir, 'standalone-preview.html'), standaloneHtml, 'utf8');

console.log(`Built portfolio to ${distDir} (base: ${basePath}) + standalone-preview.html`);
