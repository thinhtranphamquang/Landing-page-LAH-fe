// Run after npm run build: node --test scripts/resource-build.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = path.join(root, 'dist');

test('built resource hints run after viewport and before blocking CSS, for the correct route', () => {
  const html = readFileSync(path.join(dist, 'index.html'), 'utf8');
  const script = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].find(match => match[1].includes('matchMedia('));
  assert.ok(script, 'Missing early resource hints');
  assert.ok(html.indexOf('name="viewport"') < script.index, 'Viewport must be parsed before image selection');
  const stylesheet = html.search(/<link\b[^>]*rel="stylesheet"/);
  assert.ok(script.index < stylesheet, 'Resource hints must not wait for the blocking stylesheet');
  for (const pathname of ['/', '///', '/store', '/store/checkout', '/newsletter/confirm']) {
    for (const portrait of [false, true]) {
      const links = [];
      vm.runInNewContext(script[1], {
        document: { createElement: () => ({}), head: { append: link => links.push(link) } },
        location: { pathname, origin: 'https://www.leeanhhuy.com' },
        matchMedia: () => ({ matches: portrait }),
      });
      const images = links.filter(link => link.as === 'image');
      assert.equal(images.length, /^\/+$/u.test(pathname) ? 1 : 0);
      for (const link of links.filter(link => link.rel === 'preload')) {
        assert.ok(existsSync(path.join(dist, new URL(link.href, 'https://www.leeanhhuy.com').pathname)), 'Preload must reference an emitted file');
      }
      if (images.length) assert.equal(images[0].href.includes('portrait'), portrait);
    }
  }
});

test('deployed font distribution includes all full OFL notices', () => {
  for (const family of ['Raleway', 'Epilogue', 'Inter']) {
    const relative = `licenses/OFL-${family}.txt`;
    const built = readFileSync(path.join(dist, relative), 'utf8');
    assert.match(built, /SIL OPEN FONT LICENSE Version 1\.1/);
    assert.match(built, /Copyright/);
    assert.equal(built, readFileSync(path.join(root, 'public', relative), 'utf8'));
  }
});

test('the immutable namespace contains generated assets, never copied public files', () => {
  assert.ok(!existsSync(path.join(root, 'public/assets/fingerprinted')), 'Do not put mutable public files in the generated namespace');
  const files = readdirSync(path.join(dist, 'assets/fingerprinted'));
  assert.ok(files.length > 0);
  for (const file of files) assert.match(file, /-[A-Za-z0-9_-]{8}\.(?:js|css|woff2|webp|jpg|jpeg|png|svg)$/);
});

function runHints(html, origin = 'https://www.leeanhhuy.com') {
  const script = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].find(match => match[1].includes('matchMedia('));
  const links = [];
  vm.runInNewContext(script[1], {
    document: { createElement: () => ({}), head: { append: link => links.push(link) } },
    location: { pathname: '/', origin },
    matchMedia: () => ({ matches: false }),
  });
  return links;
}

test('no media preconnect is injected without VITE_SUPABASE_URL', () => {
  const html = readFileSync(path.join(dist, 'index.html'), 'utf8');
  assert.ok(!html.includes('supabase.co'));
  assert.ok(runHints(html).every(link => !link.href?.includes('supabase')));
});

test('VITE_SUPABASE_URL adds a media preconnect without crossorigin; API and font hints stay', () => {
  const outDir = path.join(root, 'node_modules/.cache/resource-build-supabase');
  const build = spawnSync(process.execPath, [path.join(root, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', outDir, '--emptyOutDir'], {
    cwd: root, encoding: 'utf8',
    env: { ...process.env, VITE_SUPABASE_URL: 'https://example.supabase.co', VITE_API_URL: 'https://api.leeanhhuy.com/api' },
  });
  assert.equal(build.status, 0, build.stderr || build.stdout);
  const links = runHints(readFileSync(path.join(outDir, 'index.html'), 'utf8'));
  const media = links.filter(link => link.href === 'https://example.supabase.co');
  assert.equal(media.length, 1);
  assert.equal(media[0].rel, 'preconnect');
  assert.ok(!('crossOrigin' in media[0]), 'img/video requests are no-cors, so no crossorigin');
  const api = links.find(link => link.href === 'https://api.leeanhhuy.com');
  assert.equal(api.crossOrigin, 'anonymous');
  assert.ok(links.some(link => link.as === 'font'));
  assert.ok(links.some(link => link.as === 'image'));
  // Same origin as the document: nothing to preconnect.
  assert.ok(runHints(readFileSync(path.join(outDir, 'index.html'), 'utf8'), 'https://example.supabase.co').every(link => link.href !== 'https://example.supabase.co'));
});
