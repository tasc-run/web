// SPDX-License-Identifier: Apache-2.0
// Sources are relative to tasc-run/find/docs. The Worker maps public paths to dist/find/.
export const findGuides = [
  { id: 'international', name: 'International', file: 'find-relay.md' },
  { id: 'europe', name: 'Europe', file: 'find-relay/europe.md' },
  { id: 'americas', name: 'Americas', file: 'find-relay/americas.md' },
  { id: 'asia-pacific', name: 'Asia and Oceania', file: 'find-relay/asia-pacific.md' },
  { id: 'it', name: 'Italiano', file: 'find-relay.it.md' },
] as const;

export const guidePath = (id: string) => id === 'international' ? 'guide/' : id + '/';
