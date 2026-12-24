import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const read = (file: string) => readFileSync(new URL('../dist/' + file, import.meta.url), 'utf8');
const guide = read('docs/index.html');

test('the note preview uses local controls, the device typeface and a same-origin module', () => {
  assert.match(guide, /<form id="note-preview" autocomplete="off" aria-label="Note preview">/);
  const sizes = guide.match(/<select id="preview-size">([^]*?)<\/select>/)?.[1] ?? '';
  assert.deepEqual([...sizes.matchAll(/value="(\d+)"/g)].map(match => match[1]), ['12', '14', '15', '17']);
  assert.match(sizes, /value="15" selected/);
  assert.match(guide, /<input id="preview-invert" type="checkbox"/);
  assert.match(guide, /<textarea id="preview-text"[^>]+aria-describedby="preview-budget"/);
  assert.match(guide, /<progress [^>]+value="19" max="512"/);
  assert.match(guide, /popovertarget="note-storage"/);
  assert.match(guide, /<dialog [^>]+aria-labelledby="note-storage-title"/);
  assert.ok(guide.includes('<script type="module" src="/note-preview.js"></script>'));
  assert.match(read('style.css'), /url\('\/sim\/TascTerminal-Regular.ttf'\)/);
  assert.doesNotMatch(read('note-preview.js'), /fetch\(|localStorage|sessionStorage/);
});

test('preview counts UTF-8 bytes, reports excess and resynchronizes after reset', () => {
  const field = Object.assign(new EventTarget(), {
    value: 'Carry what matters.', invalid: '',
    setAttribute(name: string, value: string) { assert.equal(name, 'aria-invalid'); this.invalid = value; },
  });
  const budget = { textContent: '' };
  const usage = { value: 0, max: 512 };
  const elements = new Map<string, unknown>([['#preview-text', field], ['#preview-budget', budget], ['#preview-usage', usage]]);
  const form = Object.assign(new EventTarget(), { querySelector: (key: string) => elements.get(key) });
  let frame: () => void = () => assert.fail('Expected a reset callback');
  runInNewContext(read('note-preview.js'), {
    TextEncoder, window: new EventTarget(), document: { querySelector: () => form },
    requestAnimationFrame: (fn: () => void) => { frame = fn; },
  });
  assert.equal(usage.value, 19);
  field.value = 'è'.repeat(256);
  field.dispatchEvent(new Event('input'));
  assert.equal(usage.value, 512);
  assert.equal(field.invalid, 'false');
  field.value += 'a';
  field.dispatchEvent(new Event('input'));
  assert.equal(usage.value, 512);
  assert.equal(field.invalid, 'true');
  assert.match(budget.textContent, /513 \/ 512 bytes — over the limit/);
  form.dispatchEvent(new Event('reset'));
  field.value = 'Carry what matters.';
  frame();
  assert.equal(usage.value, 19);
  assert.equal(field.invalid, 'false');
});
