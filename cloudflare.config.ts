// The deploy command passes the already tested Astro dist directory.
export default {
  worker: {
    name: 'tasc-web',
    compatibilityDate: '2026-12-23',
    domains: ['tasc.run', ...['docs', 'sim', 'lab', 'ui', 'core', 'specs', 'registry', 'link', 'gateway', 'find',
      'workspace', 'web', 'community'].map(name => name + '.tasc.run')],
    workersDev: false,
    previewUrls: false,
  },
};
