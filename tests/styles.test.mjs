import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const css = fs.readFileSync(path.resolve(__dirname, '../styles.css'), 'utf8');

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16) / 255);
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA, hexB) {
  const l1 = Math.max(relativeLuminance(hexA), relativeLuminance(hexB));
  const l2 = Math.min(relativeLuminance(hexA), relativeLuminance(hexB));
  return (l1 + 0.05) / (l2 + 0.05);
}

function readVar(name) {
  const match = css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
  assert.ok(match, `Missing CSS variable ${name}`);
  return match[1];
}

describe('WCAG AA color contrast', () => {
  it('ensures .btn-amber white text meets >= 4.5:1 contrast', () => {
    const amberDark = readVar('--amber-dark');
    assert.match(css, /\.btn-amber\s*\{[^}]*background:\s*var\(--amber-dark\)/);
    assert.ok(contrastRatio('#ffffff', amberDark) >= 4.5);
  });

  it('ensures --ink-subtle meets >= 4.5:1 contrast on both --canvas and --surface-warm', () => {
    const inkSubtle = readVar('--ink-subtle');
    const canvas = readVar('--canvas');
    const surfaceWarm = readVar('--surface-warm');
    assert.ok(contrastRatio(inkSubtle, canvas) >= 4.5);
    assert.ok(contrastRatio(inkSubtle, surfaceWarm) >= 4.5);
  });

  it('defines multi-photo gallery, active thumbnail, and lightbox dialog styles', () => {
    assert.match(css, /\.photo-gallery\s*\{/);
    assert.match(css, /\.photo-gallery-thumbs\s*\{[^}]*grid-template-columns:\s*repeat\(auto-fit,\s*minmax\(0,\s*1fr\)\);/);
    assert.match(css, /\.photo-thumb\[aria-pressed='true'\]\s*\{/);
    assert.match(css, /\.photo-thumb-fallback\s*\{/);
    assert.match(css, /\.lightbox-dialog\s*\{[^}]*padding:\s*0;/);
    assert.match(css, /\.lightbox-body\s*\{[^}]*padding:\s*1rem;/);
    assert.match(css, /\.lightbox-dialog::backdrop\s*\{/);
  });
});
