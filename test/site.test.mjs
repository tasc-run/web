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
    for (const [image] of html.matchAll(/<img\b[^>]*>/g)) assert.match(image, / alt="[^"]+"/);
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

test('the project links and experimental status are visible', () => {
  const html = read(new URL('index.html', root));
  for (const repo of ['core', 'specs', 'registry', 'gateway', 'link', 'web', 'workspace']) {
    assert.ok(html.includes('href="https://github.com/tasc-run/' + repo + '"'), repo);
  }
  assert.ok(html.includes('Early development — establishing the foundations.'));
  assert.ok(html.includes('Founded on December 23, 2026.'));
});
