// SPDX-License-Identifier: MPL-2.0
// Stable local slots. A and B keep their original storage keys and flash paths.
export const devices = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
]         ;

export function isDevice(id         )               {
  return typeof id === 'string' && devices.some(device => device === id);
}

export function deviceDomain(id        )               {
  if (!isDevice(id)) throw Error('Unknown device');
  return `device-${id.toLowerCase()}`                ;
}
