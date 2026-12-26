import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { findGuides, guidePath } from '../src/data/find-guides.ts';
import config from '../cloudflare.config.ts';

const targets = config.worker.domains.map(host => [host + '/', host === 'tasc.run' ? 'index.html' : host.split('.')[0] + '/index.html']);
targets.push(['tasc.run/contributors/', 'contributors/index.html']);
targets.push(['tasc.run/find/', 'find/index.html'], ['docs.tasc.run/find/', 'find/index.html'], ['docs.tasc.run/note-preview.js', 'note-preview.js'], ['docs.tasc.run/sim/TascTerminal-Regular.ttf', 'sim/TascTerminal-Regular.ttf'],
  ['tasc.run/components.css', 'components.css'], ['tasc.run/style.css', 'style.css'], ['tasc.run/docs/', 'docs/index.html'], ['sim.tasc.run/core/', 'sim/core/index.html'],
  ['registry.tasc.run/index.json', 'registry/index.json'], ['registry.tasc.run/cartridges/field-notes.json', 'registry/cartridges/field-notes.json']);
for (const path of ['catalog.js', 'catalog.css', 'sim/core/widgets.js', 'sim/core/query.js', 'sim/calculator.tasc', 'sim/calculator-go.tasc', 'sim/wasm/ui.wasm']) {
  targets.push(['ui.tasc.run/' + path, path]);
}
for (const path of ['widget-input.js', 'core/peripherals.js', 'pack.tasc', 'pack-go.tasc', 'units.tasc', 'units-go.tasc',
  'trail.tasc', 'trail-go.tasc', 'mesh.tasc', 'mesh-go.tasc', 'find-me.tasc', 'media.js', 'wasm/sqlite.js', 'wasm/sqlite.wasm', 'core/cartridge.js', 'core/cartridge-panel.js', 'core/organizer.js', 'wasm/organizer.wasm', 'calendar.tasc', 'clock.tasc', 'tasks.tasc', 'core/calendar.js', 'core/clock.js', 'core/widgets.js', 'core/query.js', 'contacts.tasc', 'contacts-go.tasc', 'ledger.tasc', 'ledger-go.tasc', 'calculator.tasc', 'calculator-go.tasc', 'TascTerminal-Regular.ttf', 'wasm/ui.wasm', 'wasm/panel.wasm', 'wasm/panel.js', 'core/power.js', 'finder.js', 'find-panel.js', 'find-network.js', 'find-link.js', 'find-gateway.js', 'input.js', 'wasm/tinygo.wasm', 'wasm/rust.wasm', 'app.js', 'lab.js', 'core/events.js', 'core/timer.css', 'timer.tasc', 'timer-go.tasc', 'device.js', 'profile.js', 'model.js', 'keyboard.js', 'wasm/driver.js', 'core/display.js', 'core/scale.js', 'caret.js', 'wasm/ui.js', 'core/screen.js', 'style.css', 'cartridge.css', 'tokens.css']) {
  targets.push(['sim.tasc.run/' + path, 'sim/' + path]);
}
for (const { id } of findGuides) {
  const path = guidePath(id);
  const source = 'find/' + path + 'index.html';
  targets.push(['find.tasc.run/' + path, source], ['docs.tasc.run/find/' + path, source]);
}
const release = process.env.GITHUB_SHA ?? 'local';
await Promise.all(targets.map(async ([target, path]) => {
  const expected = readFileSync(join(import.meta.dirname, '../dist', path));
  const query = path.endsWith('.wasm') || path.endsWith('.tasc')
    ? '?v=' + createHash('sha256').update(expected).digest('hex').slice(0, 16)
    : '?release=' + release;
  for (let attempt = 0; attempt < 15; attempt++) {
    try {
      const res = await fetch('https://' + target + query, { redirect: 'error', signal: AbortSignal.timeout(10000) });
      if (!res.ok) throw Error('HTTP ' + res.status);
      if (path.endsWith('.wasm') && !res.headers.get('content-type')?.startsWith('application/wasm')) throw Error('Wrong Wasm MIME');
      if (!expected.equals(Buffer.from(await res.arrayBuffer()))) throw Error('Unexpected contents');
      console.log('Verified', target);
      return;
    } catch (error) {
      if (attempt === 14) throw Error(target + ' · ' + error.message);
      await new Promise(resolve => setTimeout(resolve, 4000));
    }
  }
}));
