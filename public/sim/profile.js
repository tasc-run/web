// SPDX-License-Identifier: MPL-2.0
import { adapters, board, featureMask, namesFor,              } from './device.js';

// Browsers can expose localStorage while blocking reads or writes. Test a
// separate key so probing never changes a note or an existing preference.
export function storageReady(storage                                                      ) {
  const key = 'tasc.probe.' + Date.now();
  try {
    if (!storage || storage.getItem(key) !== null) return false;
    storage.setItem(key, '1');
    try { return storage.getItem(key) === '1'; }
    finally { storage.removeItem(key); }
  } catch {
    return false;
  }
}

// The HTML cartridge prototype can keep a draft in memory when storage is denied.
const apps                     = {
  Notes: { requires: ['display'], optional: ['keyboard', 'touch', 'storage'] },
  Clock: { requires: ['display', 'clock'], optional: [] },
  Timer: { requires: ['display', 'timer'], optional: ['touch'] },
  Settings: { requires: ['display'], optional: ['storage'] },
  Cartridges: { requires: ['display'], optional: ['storage'] },
};
export const coreNotes        = { requires: ['display', 'storage'], optional: ['keyboard', 'touch'] };

// Only the HTML prototype runs without a compiled Core.
const prototype           = {
  enabled: (supported, ready, allowed) => (supported & ready & allowed) >>> 0,
  missing: (enabled, required) => (required & ~enabled) >>> 0,
};

export function capabilities(storage         , core           , allowed                     = board.supported) {
  const runtime = core ?? prototype;
  const adapter = core ? adapters.core : adapters.cartridges;
  const ready = featureMask(adapter.filter(name => storage || name !== 'storage'));
  const enabled = runtime.enabled(featureMask(board.supported), ready, featureMask(allowed));
  function check(app       ) {
    const required = featureMask(app.requires);
    const missing = namesFor(runtime.missing(enabled, required));
    const declared = required | featureMask(app.optional);
    return {
      compatible: missing.length === 0,
      missing,
      has: (name         ) => Boolean(enabled & declared & featureMask([name])),
    };
  }
  return {
    enabled: namesFor(enabled),
    unavailable: namesFor(runtime.missing(enabled, featureMask(board.supported))),
    check,
    app: (name     ) => check(core && name === 'Notes' ? coreNotes : apps[name]),
  };
}

export function showFeatures(profile                                 ) {
  const labels                                   = {
    wifi: 'Wi-Fi', bluetooth: 'Bluetooth', gnss: 'GNSS', lora: 'LoRa', imu: 'IMU', battery: 'battery gauge',
  };
  for (const key of ['enabled', 'unavailable']         ) {
    const target = document.getElementById(key + '-features') ;
    const text = profile[key].map(name => labels[name] ?? name).join(', ') || 'None';
    if (target.textContent !== text) target.textContent = text;
  }
}
