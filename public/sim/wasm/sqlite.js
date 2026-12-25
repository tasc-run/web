// SPDX-License-Identifier: MPL-2.0


async function binary()                       {
  const url = new URL('./sqlite.wasm?v=b857b976699e9d96', import.meta.url);
  if (url.protocol === 'file:') {
    const files = 'node:fs/promises';
    return Uint8Array.from(await (await import(files)).readFile(url)).buffer;
  }
  const response = await fetch(url);
  if (!response.ok) throw Error('SQLite codec unavailable');
  return response.arrayBuffer();
}

async function load() {
  const { instance } = await WebAssembly.instantiate(await binary());
  const db = instance.exports                     ;
  // The module has a fixed memory size. Reuse its buffers synchronously and
  // always return an independent copy so a second app cannot change a result.
  const schema = new Uint8Array(db.memory.buffer, db.descriptor.value, 164);
  const rows = new Uint8Array(db.memory.buffer, db.rows.value, 512);
  const image = new Uint8Array(db.memory.buffer, db.image.value, 16384 + 32);

  function prepare(descriptor            ) {
    if (descriptor.length !== schema.length) throw Error('Invalid SQLite descriptor');
    schema.set(descriptor);
    image.fill(0);
    rows.fill(0);
  }
  return {
    encode(descriptor            , data            ) {
      if (data.length !== rows.length) throw Error('Invalid SQLite rows');
      prepare(descriptor);
      rows.set(data);
      const n = db.db_encode(schema.byteOffset, rows.byteOffset, image.byteOffset);
      if (!n || n > 16384) throw Error('Cannot encode SQLite database');
      return image.slice(0, n);
    },
    decode(descriptor            , data            ) {
      if (data.length < 512 || data.length > 16384) throw Error('Invalid SQLite image size');
      prepare(descriptor);
      image.set(data);
      if (!db.db_decode(schema.byteOffset, rows.byteOffset, image.byteOffset, data.length))
        throw Error('Invalid SQLite database');
      return rows.slice();
    },
  };
}

let pending                                     ;
export function sqliteCodec() {
  return pending ??= load().catch(error => {
    pending = undefined;
    throw error;
  });
}
