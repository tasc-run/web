// The deploy command passes the already tested Astro dist directory.
export default {
  worker: {
    name: 'tasc-web',
    compatibilityDate: '2026-12-23',
    domains: ['tasc.run'],
    workersDev: false,
    previewUrls: false,
  },
};
