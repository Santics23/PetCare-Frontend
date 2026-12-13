import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/{unitarias,componentes}/**/*.test.js'],
    environment: 'jsdom',
    environmentOptions: { jsdom: { url: 'http://localhost/' } },
    setupFiles: ['tests/ayudas/preparar.js'],
    env: { TZ: 'America/Bogota' },
    coverage: { include: ['js/**/*.js'], exclude: ['js/main.js'], reporter: ['text', 'html'] },
  },
});
