import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import config from '../cloudflare.config.ts';

const read = (file: string) => readFileSync(join(import.meta.dirname, '..', 'dist', file));
const rules = JSON.parse(readFileSync(new URL('../infra/rewrite.json', import.meta.url), 'utf8'));
const domains = new Set(config.worker.domains);

test('one distinct static entry point per public Worker domain', () => {
  assert.equal(domains.size, 14);
  for (const host of domains) {
    const dir = host === 'tasc.run' ? '' : host.split('.')[0];
    if (dir) assert.ok(rules[0].expression.includes('"' + host + '"'));
    const html = read(join(dir, 'index.html')).toString();
    assert.ok(html.includes('rel="canonical" href="https://' + host + '/"'), host);
    for (const [, href] of html.matchAll(/href="(https:\/\/[\w.-]+\.tasc\.run\/[^"]*)"/g)) {
      const url = new URL(href);
      assert.ok(domains.has(url.hostname), href);
      // Only the root of docs.tasc.run is rewritten. Static guide paths are served directly.
      const prefix = url.hostname === 'docs.tasc.run' && url.pathname !== '/' ? '' : url.hostname.split('.')[0];
      const target = prefix + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '');
      const asset = read(target);
      if (url.hash) assert.ok(asset.includes('id="' + url.hash.slice(1) + '"'), href);
    }
  }
  for (const host of ['www.tasc.run', 'inbox.tasc.run']) {
    assert.ok(!domains.has(host) && !rules[0].expression.includes(host));
  }
});

test('Find routes cover the root and guide directories without rewriting shared assets', () => {
  const expression = rules[0].expression;
  assert.ok(expression.includes('"find.tasc.run"'));
  for (const segment of ['guide', 'europe', 'americas', 'asia-pacific', 'it']) {
    assert.ok(expression.includes('"/' + segment + '/"'), segment);
    assert.ok(read('find/' + segment + '/index.html').includes('rel="canonical" href="https://find.tasc.run/' + segment + '/"'));
  }
  assert.ok(!expression.includes('"/style.css"'));
});

test('the public simulator ships both pinned Timer packages and display details', () => {
  const loader = read('sim/core/events.js').toString();
  for (const file of ['timer.tasc', 'timer-go.tasc']) {
    const bytes = read('sim/' + file);
    const version = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
    assert.ok(loader.includes('../' + file + '?v=' + version + "'"));
    assert.ok(loader.includes(createHash('sha256').update(bytes.subarray(0, -32)).digest('hex')));
  }
  for (const path of ['sim/index.html', 'sim/core/index.html']) {
    const page = read(path).toString();
    assert.match(page, /GDEQ031T10/);
    assert.match(page, /1-bit black and white/);
    assert.match(page, /Touch · CST328/);
  }
  assert.ok(read('sim/core/timer.css').length > 0);
});

test('the Core lab serves the virtual media codec, mount controls and device selector', () => {
  const page = read('sim/core/index.html').toString();
  for (const id of ['cartridge-lab','card-note','card-organizer','card-apps','card-readonly','card-import','card-export','card-database','card-download-database','card-contacts','card-download-contacts'])
    assert.ok(page.includes('id="' + id + '"'), id);
  for (const unit of ['A','B']) assert.ok(page.includes('data-device="' + unit + '"'));
  assert.ok(read('sim/core/screen.js').includes('./cartridge-panel.js'));
  assert.ok(read('sim/core/cartridge-panel.js').includes('../media.js'));
  assert.ok(read('sim/core/cartridge.js').includes('../media.js'));
  const codec = read('sim/media.js').toString();
  assert.ok(codec.includes('./wasm/sqlite.js'));
  const binary = read('sim/wasm/sqlite.wasm');
  const hash = createHash('sha256').update(binary).digest('hex').slice(0, 16);
  assert.ok(read('sim/wasm/sqlite.js').includes('./sqlite.wasm?v=' + hash));
  assert.deepEqual(WebAssembly.Module.imports(new WebAssembly.Module(binary)), []);
  assert.ok(read('docs/index.html').includes('id="portable-sqlite"'));
  assert.ok(read('docs/index.html').includes('id="portable-contacts"'));
  assert.ok(read('index.html').includes('https://docs.tasc.run/#portable-contacts'));
  assert.ok(page.includes('data-open="contacts"'));
  for (const id of ['calendar', 'clock', 'tasks'])
    assert.ok(codec.includes(createHash('sha256').update(read('sim/' + id + '.tasc')).digest('hex')), id);
});

test('the Organizer loader pins each installable package and its release fingerprint', () => {
  const loader = read('sim/core/organizer.js').toString();
  for (const id of ['calendar', 'clock', 'tasks']) {
    const bytes = read('sim/' + id + '.tasc');
    const version = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
    const digest = createHash('sha256').update(bytes.subarray(0, -32)).digest();
    assert.ok(loader.includes('../' + id + '.tasc?v=' + version + "'"), id);
    assert.deepEqual(bytes.subarray(-32), digest);
    assert.ok(loader.includes(digest.toString('hex')), id);
  }
});

test('the public simulator requests the matching revision of every Wasm binary', () => {
  const loaders = {
    rust: 'wasm/driver', tinygo: 'wasm/driver', ui: 'core/display', panel: 'core/display', organizer: 'core/organizer'
  };
  for (const [kind, path] of Object.entries(loaders)) {
    const bytes = read('sim/wasm/' + kind + '.wasm');
    const version = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
    const loader = read('sim/' + path + '.js').toString();
    assert.ok(loader.includes('/' + kind + '.wasm?v=' + version + "'"), kind);
  }
});

test('both browser engines instantiate from the public build', async () => {
  const page = read('sim/core/index.html').toString();
  assert.ok(page.includes('wasm-unsafe-eval') && page.includes('src="./screen.js"'));
  assert.ok(page.includes('href="../TascTerminal-Regular.ttf"'));
  assert.equal(read('sim/TascTerminal-Regular.ttf').readUInt32BE(), 0x00010000);
  const ui = await WebAssembly.instantiate(new Uint8Array(read('sim/wasm/ui.wasm')));
  assert.equal(typeof ui.instance.exports.ui_notes, 'function');
  assert.equal(typeof ui.instance.exports.ui_system, 'function');
  for (const name of ['ui_settings', 'ui_device', 'ui_power', 'ui_sleep'])
    assert.equal(typeof ui.instance.exports[name], 'function');
  assert.equal(typeof ui.instance.exports.ui_adjust, 'function');
  assert.match(page, /<button>Settings<\/button>/);
  for (const command of ['text-prev', 'text-next', 'theme-prev', 'theme-next'])
    assert.ok(page.includes('data-setting="' + command + '"'));
  const cartridge = read('sim/index.html').toString();
  for (const screen of [page, cartridge]) {
    assert.match(screen, /class="device-model">LILYGO T-Deck Pro</);
    assert.match(screen, /id="enabled-features"/);
    assert.doesNotMatch(screen, /\{\{model\}\}/);
    assert.doesNotMatch(screen, /id="(?:theme|text-size)"/);
    assert.match(screen, /class="display-scale"/);
  }
  assert.match(cartridge, /<section id="settings"[^>]*>[\s\S]*?id="appearance"[\s\S]*?id="device-size"/);
  assert.match(cartridge, /href="\.\/cartridge\.css"/);
  assert.match(read('sim/cartridge.css').toString(), /Tasc Terminal/);
  assert.deepEqual(WebAssembly.Module.imports(ui.module), []);
  for (const [which, kind] of ['rust', 'tinygo'].entries()) {
    const module = await WebAssembly.compile(new Uint8Array(read('sim/wasm/' + kind + '.wasm')));
    const { exports } = await WebAssembly.instantiate(module, {env: {abort() { throw Error('abort'); }}});
    if (typeof exports._initialize === 'function') exports._initialize();
    assert.equal((exports.tasc_identity as () => number)(), which + 1);
    assert.equal(typeof exports.tasc_step, 'function');
    assert.equal(typeof exports.tasc_power, 'function');
    assert.equal(typeof exports.tasc_enabled, 'function');
    assert.equal(typeof exports.tasc_missing, 'function');
  }
  for (const file of ['app.js', 'lab.js', 'wasm/panel.js', 'core/power.js', 'input.js', 'core/events.js', 'core/widgets.js', 'device.js', 'profile.js', 'model.js', 'keyboard.js', 'core/display.js', 'core/scale.js', 'caret.js', 'wasm/ui.js', 'core/screen.js', 'wasm/driver.js']) {
    assert.doesNotMatch(read('sim/' + file).toString(), /from ['"][^'"]+\.ts['"]/);
  }
  const catalog = JSON.parse(read('registry/index.json').toString());
  for (const { id, manifest } of catalog.cartridges) {
    assert.equal(JSON.parse(read('registry/' + manifest).toString()).id, id);
  }
});
