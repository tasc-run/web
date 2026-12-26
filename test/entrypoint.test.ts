import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import config from '../cloudflare.config.ts';

test('the main navigation links directly to every public host and the browser Core', () => {
  const page = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const nav = page.match(/<nav aria-label="Main">([\s\S]*?)<\/nav>/)?.[1];
  assert.ok(nav, 'Missing main navigation');
  assert.match(nav, /<summary[^>]*>Explore<\/summary>/);
  const links = [...nav.matchAll(/<a [^>]*href="([^"]+)"/g)].map(([, href]) => href);
  for (const host of config.worker.domains) {
    if (host !== 'tasc.run') assert.ok(links.includes('https://' + host + '/'), host);
  }
  assert.ok(links.includes('https://sim.tasc.run/core/'));
  assert.equal(links.length, new Set(links).size);
});

test('each project and local guide identify the current destination in Explore', () => {
  for (const slug of ['core', 'find', 'specs', 'registry', 'gateway', 'link', 'workspace', 'web', 'community', 'lab']) {
    const page = readFileSync(new URL('../dist/' + slug + '/index.html', import.meta.url), 'utf8');
    const panel = page.match(/<details\b[^>]*id="explore"[^>]*>([\s\S]*?)<\/details>/)?.[1];
    assert.ok(panel, slug);
    const current = [...panel.matchAll(/<a [^>]*href="([^"]+)"[^>]*aria-current="page"/g)];
    assert.deepEqual(current.map(([, href]) => href), ['https://' + slug + '.tasc.run/']);
  }
});
