// SPDX-License-Identifier: Apache-2.0
// One simulated boot. The caller supplies complete UART lines without LF and a local clock.
export function createRelay() {
  let slot = 'off';
  let lastTime = 0;
  const seen = new Map<string, number>();

  return (line: string, nowSeconds: number): string => {
    if (!Number.isSafeInteger(nowSeconds) || nowSeconds < lastTime || nowSeconds > Number.MAX_SAFE_INTEGER - 900) {
      throw new RangeError('Expected monotonic uptime in whole seconds');
    }
    lastTime = nowSeconds;
    if (line.length > 287 || /[^\x20-\x7e\r]/.test(line)) return 'drop format';
    if (line.endsWith('\r')) line = line.slice(0, -1);

    if (line === 'enable R1' || line === 'enable R2') slot = line.slice(-2);
    else if (line === 'disable') slot = 'off';
    else if (line.startsWith('receive ')) {
      const match = /^receive (0|[1-9][0-9]*) (0|[1-9][0-9]*) ([0-9a-f]+)$/.exec(line);
      if (!match) return 'drop format';
      const age = Number(match[1]), hops = Number(match[2]), packet = match[3];
      if (age > 0xffffffff || hops > 0xffffffff) return 'drop format';

      // An opaque envelope can be checked for shape, never authenticated by the relay.
      const device = packet.length === 120 && packet.startsWith('0101', 32);
      const witness = packet.length === 250 && packet.startsWith('0102', 32) && packet.startsWith('04', 60);
      if (!device && !witness) return 'drop format';
      if (slot === 'off' || age >= 900 || hops >= 2) return 'drop policy';

      const id = packet.slice(0, 32);
      for (const [key, until] of seen) if (until <= nowSeconds) seen.delete(key);
      if (seen.has(id)) return 'drop policy';
      if (seen.size >= 32) return 'drop full';
      seen.set(id, nowSeconds + 900);
      return `forward ${age} ${hops + 1} ${packet}`;
    } else if (line !== 'status') return 'drop command';
    return 'status ' + slot;
  };
}
