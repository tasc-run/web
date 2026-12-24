import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const dist = new URL('../dist/', import.meta.url);
const read = (file: string) => readFileSync(new URL(file, dist), 'utf8');
const page = read('ui/index.html');

test('the catalog connects all eleven native controls to real, local examples', () => {
  const list = page.match(/<ul class="control-index">([\s\S]*?)<\/ul>/)?.[1];
  assert.ok(list);
  const items = [...list.matchAll(/<a href="#([\w-]+)"><strong>([^<]+)<\/strong><code>(ui_\w+)<\/code>/g)];
  assert.deepEqual(items.map(item => item[2]), [
    'Text', 'Button', 'Input', 'List', 'Select', 'Toggle', 'Dialog', 'Progress', 'Icon', 'Stack', 'Grid',
  ]);
  assert.equal(new Set(items.map(item => item[3])).size, 11);
  for (const [, target] of items) assert.ok(page.includes('id="' + target + '"'), target);
  assert.match(page, /href="https:\/\/ui\.tasc\.run\/" aria-current="page"/);
  assert.match(page, /<a href="https:\/\/sim\.tasc\.run\/core\/\?app=calculator"/);
});

test('both Calculator displays use a single package selection, native preview and shared keypad template', () => {
  const size = page.match(/<select id="calc-size">([^]*?)<\/select>/)?.[1] ?? '';
  assert.deepEqual([...size.matchAll(/value="(\d+)"/g)].map(match => Number(match[1])), [12, 14, 15, 17]);
  assert.match(size, /value="15" selected/);
  assert.match(page, /<output id="result" aria-label="Result" aria-live="polite"/);
  assert.match(page, /<canvas width="240" height="320" id="calc-panel" aria-hidden="true"/);
  assert.match(page, /<template id="key-template"><button class="button secondary"/);
  assert.match(page, /<script type="module" src="\/catalog.js"><\/script>/);
  assert.match(page, /<script type="module" src="\/note-preview.js"><\/script>/);
  assert.ok(read('catalog.js').includes('/sim/core/widgets.js'));
  assert.doesNotMatch(read('catalog.js'), /\beval\(|new Function\(|\bfetch\(|localStorage|sessionStorage/);
});

test('history and clipboard use the guest, with an explicit manual clipboard fallback', () => {
  const script = read('catalog.js');
  assert.deepEqual([...page.matchAll(/data-history="([^"]+)"/g)].map(match => match[1]),
    ['older', 'newer', 'recall', 'erase-history']);
  for (const id of ['calc-copy', 'calc-paste', 'calc-retention', 'calc-feedback']) assert.ok(page.includes('id="' + id + '"'));
  assert.match(page, /<form id="calc-manual" hidden autocomplete="off"/);
  assert.match(script, /app\.history\(action\)/);
  assert.match(script, /app\.paste\(/);
  assert.match(script, /current\.copy\(\)/);
  assert.match(script, /confirm\(/);
});

test('the two downloads match the Calculator release names, ID and revision', () => {
  const [rust, go] = ['calculator.tasc', 'calculator-go.tasc'];
  for (const [i, file] of [rust, go].entries()) {
    assert.ok(page.includes('href="/sim/' + file + '" download="' + file + '"'));
    const bytes = readFileSync(new URL('sim/' + file, dist));
    assert.equal(bytes.subarray(0, 4).toString(), 'TASC');
    assert.equal(bytes.subarray(16, 16 + bytes[7]).toString(), 'calculator');
    assert.equal(bytes.readUInt32LE(12), i + 5);
    const module = new WebAssembly.Module(Uint8Array.from(bytes.subarray(56, -32)));
    assert.ok(WebAssembly.Module.imports(module).some(entry => entry.module === 'tasc' && entry.name === 'query'));
    const names = WebAssembly.Module.exports(module).map(entry => entry.name);
    for (const name of ['tasc_event', 'tasc_data', 'tasc_clipboard', 'tasc_ui', 'tasc_sqlite']) assert.ok(names.includes(name), name);
    assert.ok(bytes[6] & 2, 'Calculator requests write access for persistent history');
  }
});
