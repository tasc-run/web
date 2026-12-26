import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const read = (file: string) => readFileSync(new URL('../dist/' + file, import.meta.url), 'utf8');
const script = read('theme.js');
const css = read('components.css');

test('the main pages load the same early theme initializer and labelled native menu', () => {
  for (const path of ['index.html', 'docs/index.html', 'contributors/index.html']) {
    const html = read(path);
    const head = html.split('</head>')[0];
    assert.match(head, /<script src="\/theme\.js"><\/script>\s*<link rel="stylesheet"/);
    const menu = html.match(/<label class="theme" hidden>Theme\s*<select id="theme">([\s\S]+?)<\/select>\s*<\/label>/);
    assert.ok(menu, path);
    assert.deepEqual([...menu[1].matchAll(/<option value="(\w+)">(\w+)<\/option>/g)]
      .map(([, value, text]) => [value, text]), [['system', 'System'], ['light', 'Light'], ['dark', 'Dark']]);
  }
});

type ThemeStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function load(storage: ThemeStorage, dark = false) {
  const root = { dataset: { theme: '' } };
  const system = Object.assign(new EventTarget(), { matches: dark });
  const picker = Object.assign(new EventTarget(), { value: '', parentElement: { hidden: true } });
  const document = Object.assign(new EventTarget(), {
    documentElement: root,
    querySelector(selector: string) { assert.equal(selector, '#theme'); return picker; },
  });
  const window = Object.assign(new EventTarget(), {
    matchMedia(query: string) { assert.equal(query, '(prefers-color-scheme: dark)'); return system; },
  });
  runInNewContext(script, { document, window, localStorage: storage });
  const initial = root.dataset.theme;
  document.dispatchEvent(new Event('DOMContentLoaded'));
  assert.equal(picker.parentElement.hidden, false);
  return {
    initial, picker, window,
    get theme() { return root.dataset.theme; },
    choose(value: string) { picker.value = value; picker.dispatchEvent(new Event('change')); },
    toggleOS() { system.matches = !system.matches; system.dispatchEvent(new Event('change')); },
  };
}

test('system follows the OS, manual choices persist across pages and System clears the override', () => {
  const store = new Map<string, string>();
  const storage: ThemeStorage = {
    getItem: key => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
    removeItem: key => store.delete(key),
  };
  const home = load(storage, true);
  assert.equal(home.initial, 'dark');
  assert.equal(home.picker.value, 'system');
  home.toggleOS();
  assert.equal(home.theme, 'light');
  home.choose('dark');
  assert.equal(home.theme, 'dark');
  assert.deepEqual([...store], [['tasc.theme', 'dark']]);
  const docs = load(storage);
  assert.equal(docs.initial, 'dark');
  assert.equal(docs.picker.value, 'dark');
  docs.choose('light');
  docs.toggleOS();
  assert.equal(docs.theme, 'light');
  home.window.dispatchEvent(Object.assign(new Event('storage'), { key: 'tasc.theme' }));
  assert.equal(home.picker.value, 'light');
  docs.choose('system');
  assert.equal(docs.theme, 'dark');
  assert.equal(store.size, 0);
  home.window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }));
  assert.equal(home.picker.value, 'system');
});

test('bad preferences and denied storage leave a usable local control', () => {
  const denied = () => { throw new Error('Storage disabled'); };
  const page = load({ getItem: denied, setItem: denied, removeItem: denied });
  page.choose('dark');
  assert.equal(page.theme, 'dark');
  page.choose('system');
  assert.equal(page.theme, 'light');
  assert.equal(load({ getItem: () => 'invalid', setItem: denied, removeItem: denied }, true).picker.value, 'system');
});

function luminance(hex: string) {
  const pairs = hex.match(/../g);
  assert.ok(pairs);
  const [r, g, b] = pairs.map(pair => {
    const value = parseInt(pair, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

test('canvas palettes meet AA contrast and CSS provides the same dark fallback', () => {
  const [light, dark, fallback] = [...css.matchAll(/:root[^{]*\{([^}]+)\}/g)].map(([, rule]) =>
    Object.fromEntries([...rule.matchAll(/--([\w-]+): #([\da-f]{6})/g)].map(([, key, hex]) => [key, hex])));
  assert.deepEqual(fallback, dark);
  assert.deepEqual([light.paper, light.ink, dark.paper, dark.ink, light.signal],
    ['f7f6ef', '303638', '303638', 'f7f6ef', 'ff5626']);
  for (const palette of [light, dark]) {
    const inverse = [palette.ink, palette['inverse-accent']].map(luminance).sort((a, b) => a - b);
    assert.ok((inverse[1] + 0.05) / (inverse[0] + 0.05) >= 4.5, 'manifesto signature');
    for (const key of ['ink', 'muted', 'focus']) {
      const [a, b] = [palette.paper, palette[key]].map(luminance).sort((x, y) => x - y);
      assert.ok((b + 0.05) / (a + 0.05) >= (key === 'focus' ? 3 : 4.5), key);
    }
  }
});
