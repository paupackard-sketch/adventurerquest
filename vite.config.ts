import { defineConfig } from 'vite';

export default defineConfig({
  // relative paths, so the build also works under /games/<id>/ on the portal
  base: './',
  server: { port: 5190, strictPort: false },
});
