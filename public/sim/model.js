// SPDX-License-Identifier: MPL-2.0
export const cartridges = {
  Essential: ['Notes', 'Clock'],
  Focus: ['Timer', 'Notes'],
}         ;

export const durations = [1, 5, 15, 25, 45];
export const preferences = ['system', 'light', 'dark']         ;

export function isCartridge(id         )                  {
  return typeof id === 'string' && Object.hasOwn(cartridges, id);
}

export function homeItems(cartridge           )        {
  return [...cartridges[cartridge], 'Cartridges', 'Settings'];
}

export function move(index        , direction        , count        ) {
  return (index + direction + count) % count;
}

const key = 'tasc.simulator.v1';

export function load(storage                           )        {
  const defaults        = { cartridge: 'Essential', theme: 'system', note: '' };
  try {
    const raw = storage?.getItem(key);
    if (!raw) return defaults;
    const stored          = JSON.parse(raw);
    if (stored && typeof stored === 'object') {
      if ('cartridge' in stored && isCartridge(stored.cartridge)) defaults.cartridge = stored.cartridge;
      if ('theme' in stored) defaults.theme = preferences.find(name => name === stored.theme) ?? 'system';
      if ('note' in stored && typeof stored.note === 'string') defaults.note = stored.note;
    }
  } catch {
    // Browsers can deny storage entirely or leave an invalid entry behind.
  }
  return defaults;
}

export function save(storage                                      , state       ) {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function timer(minutes = 25)        {
  if (!durations.includes(minutes)) throw new RangeError('Unsupported timer duration');
  return { minutes, left: minutes * 60_000, end: null };
}

// An absolute deadline keeps the timer accurate if the tab is suspended.
export function remaining(clock       , now        ) {
  return clock.end === null ? clock.left : Math.max(0, clock.end - now);
}

export function toggle(clock       , now        )        {
  const left = remaining(clock, now);
  if (clock.end !== null && left > 0) return { ...clock, left, end: null };
  return { ...clock, end: now + (left || clock.minutes * 60_000) };
}

export function countdown(ms        ) {
  const seconds = Math.ceil(ms / 1000);
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
}
