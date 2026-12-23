import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import test from 'node:test';

const root = new URL('../public/', import.meta.url);
const read = url => readFileSync(url, 'utf8');

for (const path of ['index.html', 'docs/index.html']) {
  const page = new URL(path, root);
  const html = read(page);
  test(path + ' has a language, a viewport, a single main heading and image alternatives', () => {
    assert.match(html, /<html lang="en">/);
    assert.match(html, /name="viewport"/);
    assert.equal(html.match(/<h1\b/g)?.length, 1);
    for (const [image] of html.matchAll(/<img\b[^>]*>/g)) {
      assert.match(image, image.includes('src="identity/') ? / alt=""/ : / alt="[^"]+"/);
    }
  });

  test(path + ' local resources and fragments resolve inside public/', () => {
    for (const [, target] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = new URL(target, page);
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
  const list = html.match(/<ul class="repos">([\s\S]*?)<\/ul>/)[1];
  const links = [...list.matchAll(/<a href="https:\/\/github\.com\/tasc-run\/([^"]+)">([\s\S]*?)<\/a>/g)];
  const expected = new Set(['core', 'specs', 'registry', 'gateway', 'link', 'web', 'workspace', '.github']);
  for (const [, repo, body] of links) {
    assert.ok(expected.delete(repo), 'Unexpected or duplicate repository ' + repo);
    const tile = repo === '.github' ? 'community' : repo;
    assert.ok(body.includes('src="identity/' + tile + '.svg"'), repo);
    assert.match(body, /width="72" height="72"/);
    assert.match(body, / alt=""/);
    assert.ok(body.includes('<strong>' + tile[0].toUpperCase() + tile.slice(1) + '</strong>'), repo);
  }
  assert.equal(expected.size, 0);
});

test('the experimental status and founding date are visible', () => {
  const html = read(new URL('index.html', root));
  assert.ok(html.includes('Early development — establishing the foundations.'));
  assert.ok(html.includes('Founded on December 23, 2026.'));
});

test('technical artwork and subsystem images follow the document color scheme', () => {
  const page = read(new URL('index.html', root));
  const images = [...page.matchAll(/<img src="([^"]+\.svg)"/g)].map(match => match[1]);
  assert.equal(images.length, 10);
  for (const file of images) {
    const svg = read(new URL(file, root));
    assert.match(svg, /prefers-color-scheme:\s*dark/, file);
    assert.match(svg, /currentColor/, file);
    assert.doesNotMatch(svg, /<pattern|url\(#grid\)|fill="null"/, file);
  }
  assert.doesNotMatch(read(new URL('device.svg', root)), /<rect width="480" height="510"/);
});
