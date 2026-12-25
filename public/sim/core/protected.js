// SPDX-License-Identifier: MPL-2.0
import { decodeMedium, encodeMedium, MAX_MEDIA_BYTES, to64,             } from '../media.js';
import { openBytes, sealBytes, secureOverhead,             } from '../secure.js';
import { mediaKey,            } from './cartridge.js';

const liveDevices = new WeakSet        ();
export function isProtectedDevice(store         ) { return !!store && liveDevices.has(store); }

export const protectedName = (domain        ) => 'tasc.secure.v1.' + domain;

export function encryptedCopy(storage       ) {
  const snapshot = storage.getItem(protectedName('cartridge'));
  if (!snapshot) throw Error('Insert a protected cartridge first.');
  return unpack(snapshot);
}

function unpack(value        ) {
  if (value.length > Math.ceil((MAX_MEDIA_BYTES + secureOverhead) / 3) * 4)
    throw Error('Encrypted storage exceeds the size limit.');
  const raw = atob(value);
  return Uint8Array.from(raw, b => b.charCodeAt(0));
}

async function decrypt(bytes            , key           , domain        ) {
  if (domain === 'cartridge') return new Map([[mediaKey, JSON.stringify(await readCartridge(bytes, key))]]);
  const clear = await openBytes(bytes, key, domain);
  try {
    const record = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(clear));
    if (record === null || typeof record !== 'object' || Array.isArray(record) ||
      Object.values(record).some(value => typeof value !== 'string')) throw Error('Invalid device storage.');
    return new Map(Object.entries        (record));
  } finally { clear.fill(0); }
}

export async function readCartridge(bytes            , key           )                  {
  const clear = await openBytes(bytes, key, 'cartridge');
  try { return await decodeMedium(clear); }
  finally { clear.fill(0); }
}

// Guests use a synchronous row window. Only the encrypted checkpoint crosses
// the persistence boundary. Ejection, locking and switching wait for flush().
export async function openVolume(storage       , domain        , key           , report        ,
  exportedReplacement         ) {
  const name = protectedName(domain);
  let expected = storage.getItem(name);
  if (exportedReplacement !== undefined && (domain !== 'cartridge' || expected !== exportedReplacement))
    throw Error('Cartridge changed. Export the current copy and try again.');
  const entries = expected === null || exportedReplacement !== undefined
    ? new Map                () : await decrypt(unpack(expected), key, domain);
  let live = true;
  let changed = false;
  let saving                           ;
  let failed = false;

  function check() {
    if (!live || failed) throw Error('Protected storage locked. Unlock again.');
    if (storage.getItem(name) !== expected) throw Error('Protected storage changed in another tab. Unlock again.');
  }

  async function commit() {
    while (changed) {
      changed = false;
      const bytes = domain === 'cartridge'
        ? await encodeMedium(JSON.parse(entries.get(mediaKey) ))
        : new TextEncoder().encode(JSON.stringify(Object.fromEntries(entries)));
      try {
        const sealed = to64(await sealBytes(bytes, key, domain));
        check();
        storage.setItem(name, sealed);
        if (storage.getItem(name) !== sealed) throw Error('Unconfirmed encrypted write.');
        expected = sealed;
      } finally { bytes.fill(0); }
    }
  }

  function queue() {
    changed = true;
    if (saving) return;
    report('saving');
    // Coalesce writes from a single synchronous event. A subsequent change
    // during encryption is handled by the same drain before reporting success.
    saving = Promise.resolve().then(commit).then(() => {
      saving = undefined;
      if (changed) queue();
      else report('saved');
    }, () => {
      failed = true;
      liveDevices.delete(store);
      entries.clear();
      report('failed');
    });
  }

  const store        = {
    getItem(id) { check(); return entries.get(id) ?? null; },
    setItem(id, value) {
      check();
      if (entries.get(id) === value) return;
      entries.set(id, value);
      queue();
    },
    removeItem(id) {
      check();
      if (domain === 'cartridge') throw Error('Cannot remove a protected cartridge.');
      if (entries.delete(id)) queue();
    },
  };
  if (domain !== 'cartridge') {
    liveDevices.add(store);
    if (expected === null) queue();
  }
  return {
    store,
    async flush() {
      while (saving && !failed) await saving;
      check();
    },
    close() {
      live = false;
      liveDevices.delete(store);
      entries.clear();
    },
  };
}
