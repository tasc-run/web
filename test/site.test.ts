import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import test from 'node:test';

const root = new URL('../dist/', import.meta.url);
const read = (url: URL) => readFileSync(url, 'utf8');

for (const path of ['index.html', 'docs/index.html', 'ui/index.html']) {
  const page = new URL(path, root);
  const html = read(page);
  test(path + ' links to its public URL and licensing information', () => {
    const canonical = path === 'index.html' ? 'https://tasc.run/' : path === 'docs/index.html' ? 'https://docs.tasc.run/' : 'https://ui.tasc.run/';
    assert.ok(html.includes('rel="canonical" href="' + canonical + '"'));
    assert.ok(html.includes('href="https://github.com/tasc-run/web#license"'));
  });
  test(path + ' has a language, a viewport, a single main heading and image alternatives', () => {
    assert.match(html, /<html lang="en">/);
    assert.match(html, /name="viewport"/);
    assert.equal(html.match(/<h1\b/g)?.length, 1);
    for (const [image] of html.matchAll(/<img\b[^>]*>/g)) {
      assert.match(image, / alt="[^"]+"/);
    }
  });

  test(path + ' local resources and fragments resolve inside dist/', () => {
    for (const [, target] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = target.startsWith('/') ? new URL('.' + target, root) : new URL(target, page);
      if (url.protocol === 'https:') continue;
      assert.ok(url.href.startsWith(root.href), target);
      if (url.pathname.endsWith('/')) url.pathname += 'index.html';
      assert.ok(statSync(url).isFile(), target);
      if (url.hash) assert.ok(read(url).includes('id="' + url.hash.slice(1) + '"'), target);
    }
  });
}

test('each ecosystem link pairs the correct decorative tile with a visible title', () => {
  const html = read(new URL('index.html', root));
  const list = html.match(/<ul class="repos">([\s\S]*?)<\/ul>/)?.[1];
  assert.ok(list, 'Missing repository list');
  const links = [...list.matchAll(/<a href="https:\/\/([a-z]+)\.tasc\.run\/">([\s\S]*?)<\/a>/g)];
  const expected = new Set(['core', 'specs', 'registry', 'gateway', 'link', 'web', 'workspace', 'community']);
  for (const [, repo, body] of links) {
    assert.ok(expected.delete(repo), 'Unexpected or duplicate repository ' + repo);
    const tile = repo;
    const art = body.match(/<svg class="artwork"[^>]+>/)?.[0];
    assert.ok(art, repo);
    assert.ok(art.includes('data-asset="identity/' + tile + '.svg"'), repo);
    assert.match(art, /width="72" height="72"/);
    assert.match(art, /aria-hidden="true"/);
    assert.ok(body.includes('<strong>' + tile[0].toUpperCase() + tile.slice(1) + '</strong>'), repo);
  }
  assert.equal(expected.size, 0);
});

test('the experimental status and founding date are visible', () => {
  const html = read(new URL('index.html', root));
  assert.ok(html.includes('Early development — establishing the foundations.'));
  assert.ok(html.includes('Founded on December 23, 2026.'));
});

test('all ten illustrations inherit the page palette, including the docs wordmark', () => {
  for (const [file, count] of [['index.html', 10], ['docs/index.html', 1]] as const) {
    const html = read(new URL(file, root));
    const images = [...html.matchAll(/<svg class="artwork" data-asset="([^"]+)"[^>]*>[^]*?<\/svg>/g)];
    assert.equal(images.length, count);
    assert.doesNotMatch(html, /<img[^>]+src="[^"]+\.svg"/);
    for (const [svg, asset] of images) {
      const original = read(new URL(asset, root));
      const title = original.match(/<title>[^<]+<\/title>/)?.[0];
      assert.ok(title, asset);
      assert.ok(svg.includes(title), asset);
      assert.match(svg, /currentColor/, asset);
      assert.doesNotMatch(svg, /<style|prefers-color-scheme|<pattern|url\(#grid\)|fill="null"/, asset);
      assert.match(svg, /focusable="false"/);
    }
    const logo = images.find(([, asset]) => asset === 'wordmark.svg')?.[0];
    assert.ok(logo, 'Missing wordmark');
    assert.match(logo, /role="img" aria-label="tasc\."/);
  }
  const home = read(new URL('index.html', root));
  assert.match(home, /role="img" aria-label="Concept drawing of a handheld device/);
  assert.match(home, /fill="var\(--surface\)"/);
  assert.match(home, /fill="var\(--display\)"/);
  const css = read(new URL('style.css', root));
  assert.match(css, /\.artwork \{[^}]*color: var\(--ink\)/);
  assert.match(css, /figure \.artwork \{[^}]*--surface: var\(--paper\)/);
  assert.match(css, /html\[data-theme="dark"\] figure \.artwork \{ --display: #272d2f/);
  assert.match(css, /@media \(prefers-color-scheme: dark\) \{\s*html:not\(\[data-theme\]\) figure \.artwork/);
  assert.doesNotMatch(read(new URL('device.svg', root)), /<rect width="480" height="510"/);
});

test('the static output preserves the offline guide and needs no client framework', () => {
  for (const path of ['index.html', 'docs/index.html']) {
    const html = read(new URL(path, root));
    assert.deepEqual([...html.matchAll(/<script\b[^>]*src="([^"]+)"/g)].map(match => match[1]),
      path === 'docs/index.html' ? ['/theme.js', '/note-preview.js'] : ['/theme.js']);
    assert.doesNotMatch(html, /<astro-island\b/);
    for (const asset of ['components.css', 'style.css', 'symbol.svg']) {
      assert.ok(html.includes('href="/' + asset + '"'), asset + ' must resolve at the root of each host');
    }
  }
  const doc = read(new URL('docs/index.html', root));
  const commands = [...doc.matchAll(/<pre\b[^>]*><code>([^<]+)<\/code><\/pre>/g)].map(match => match[1]);
  assert.deepEqual(commands, [
    ['core', 'specs', 'registry', 'workspace'].map(repo => 'git clone https://github.com/tasc-run/' + repo + '.git').join('\n'),
    'node core/simulator/server.ts',
    'pnpm --dir workspace firmware:screen',
    'pnpm --dir workspace firmware:screen --core tinygo',
    'pnpm --dir workspace app:examples\npnpm --dir workspace app:inspect ../core/firmware/build/examples/field-notes-v1.tasc',
    'node core/src/inspect.mjs --vectors specs/cartridges/vectors.json\nnode core/src/inspect.mjs registry/cartridges/field-notes.json',
    'pnpm --dir workspace firmware:test',
  ]);
  assert.match(doc, /field-notes: notes, clock/);
});

test('public entry points distinguish the browser simulator, registry preview and local firmware', () => {
  const home = read(new URL('index.html', root));
  const doc = read(new URL('docs/index.html', root));
  for (const html of [home, doc]) {
    for (const host of ['tasc.run', 'sim.tasc.run', 'sim.tasc.run/core', 'registry.tasc.run', 'ui.tasc.run']) {
      assert.ok(html.includes('href="https://' + host + '/"'), host);
    }
    assert.doesNotMatch(html, /href="https?:\/\/127\.0\.0\.1/);
    assert.match(html, /registry preview/i);
    assert.match(html, /QEMU/);
  }
  assert.ok(home.includes('href="https://docs.tasc.run/"'));
  for (const [, id] of home.matchAll(/href="https:\/\/docs\.tasc\.run\/#([^"]+)"/g)) {
    assert.ok(doc.includes('id="' + id + '"'), 'Missing guide section ' + id);
  }
  for (const html of [home, doc]) assert.ok(html.includes('href="https://sim.tasc.run/core/?app=calendar"'));
  for (const id of ['date-time', 'calendar']) assert.ok(doc.includes('id="' + id + '"'));
  assert.ok(doc.includes('pnpm firmware:calendar'));
  assert.match(doc, /Use trusted files only/);
  assert.match(doc, /browser-only note of up to 512 UTF-8 bytes/);
  assert.match(doc, /The emulator runs locally/);
  for (const host of ['core', 'specs', 'registry', 'gateway', 'link', 'web', 'workspace', 'community', 'lab']) {
    assert.ok(doc.includes('href="https://' + host + '.tasc.run/"'), host);
  }
  assert.match(doc, /tasc\.notes\.v0/);
  assert.match(doc, /first-board protocol/);
  assert.match(doc, /field-notes-v2\.tasc/);
});

test('link arrows are monochrome vectors independent of emoji font support', () => {
  for (const [file, count] of [['index.html', 11], ['docs/index.html', 3]] as const) {
    const html = read(new URL(file, root));
    assert.doesNotMatch(html, /[↗→]/u);
    const arrows = [...html.matchAll(/<svg class="arrow"[^>]*>[^]*?<\/svg>/g)];
    assert.equal(arrows.length, count);
    for (const [icon] of arrows) {
      assert.match(icon, /aria-hidden="true"/);
      assert.match(icon, /stroke="currentColor"/);
      assert.match(icon, /<path d="M/);
    }
  }
  assert.doesNotMatch(read(new URL('style.css', root)), /[↗→]/u);
});
