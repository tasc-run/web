import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import credits from '../src/data/contributors.json' with { type: 'json' };

const read = (file: string) => readFileSync(new URL('../dist/' + file + 'index.html', import.meta.url), 'utf8');
const destination = 'https://tasc.run/contributors/';

test('contributors are reachable from the homepage, Explore, Community and docs', () => {
  for (const path of ['', 'community/', 'docs/', 'contributors/']) {
    const page = read(path);
    const menu = page.match(/<details[^>]+id="explore"[^>]*>([\s\S]*?)<\/details>/)?.[1];
    const link = menu?.match(/<a [^>]+>Contributors<\/a>/)?.[0];
    assert.ok(link?.includes('href="' + destination + '"'));
    assert.equal(link?.includes('aria-current="page"'), path === 'contributors/');
    if (path !== 'contributors/') assert.ok(page.split('<main')[1].split('</main>')[0].includes(destination));
    if (path === '') assert.ok(page.split('<main')[1].split('</section>')[0].includes(destination));
  }
});

test('each project links its own contributor guide and appears in the directory', () => {
  const page = read('contributors/');
  assert.ok(page.includes('rel="canonical" href="' + destination + '"'));
  assert.equal(page.match(/<h1\b/g)?.length, 1);
  const projects = ['core', 'specs', 'registry', 'gateway', 'link', 'web', 'workspace', '.github', 'find'];
  assert.deepEqual(Object.keys(credits).sort(), projects.sort());
  for (const repo of projects) {
    const slug = repo === '.github' ? 'community' : repo;
    const url = 'https://github.com/tasc-run/' + repo + '/blob/main/CONTRIBUTORS.md';
    assert.ok(page.includes('href="' + url + '"'), repo);
    assert.ok(page.includes('data-asset="identity/' + slug + '.svg"'), slug);
    assert.ok(read(slug + '/').includes('href="' + url + '"'), slug);
  }
  for (const [, id] of page.matchAll(/href="#([^"]+)"/g)) assert.ok(page.includes('id="' + id + '"'), id);
});

test('commit credits are deduplicated and task links distinguish board requirements', () => {
  const page = read('contributors/');
  const profiles = [...page.matchAll(/href="https:\/\/github.com\/([a-z0-9-]+)"/gi)]
    .map(([, login]) => login.toLowerCase()).filter(login => login !== 'tasc-run');
  const expected = new Set(Object.values(credits).flat().map(x => x.toLowerCase()));
  assert.ok(expected.size > 0);
  assert.deepEqual(profiles, [...expected].sort());
  assert.doesNotMatch(page, /api\.github\.com|avatars\.githubusercontent\.com|mailto:/);
  for (const repo of ['link', 'specs', 'core']) assert.ok(page.includes('https://github.com/tasc-run/' + repo + '/issues/1'));
  assert.match(page, /T-Deck Pro required/);
  assert.ok(page.includes('CONTRIBUTING.md#recognition'));
  assert.ok(page.includes('SECURITY.md'));
});

test('Help wanted links four specific host tasks, separately from physical validation', () => {
  const page = read('contributors/');
  const section = page.split('aria-labelledby="start"')[1].split('</section>')[0];
  assert.match(section, /Help wanted/);
  assert.doesNotMatch(section, /good first issue|T-Deck Pro required/i);
  const issues = [...section.matchAll(/href="https:\/\/github.com\/tasc-run\/([\w-]+\/issues\/\d+)"/g)];
  assert.deepEqual(issues.map(match => match[1]).sort(), [
    'core/issues/3', 'core/issues/4', 'find/issues/1', 'gateway/issues/1',
  ]);
  assert.ok(section.includes('https://github.com/orgs/tasc-run/discussions/categories/developer-support'));
  assert.ok(page.includes('https://find.tasc.run/#relay'));
});
