import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://tasc.run',
  output: 'static',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
});
