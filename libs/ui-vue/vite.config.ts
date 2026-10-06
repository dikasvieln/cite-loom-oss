// libs/ui-vue/vite.config.ts
import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  plugins: [],
  resolve: {
    alias: {
      '@flipper/design-tokens/scss': path.resolve(__dirname, '../design-tokens/src/lib/scss/index.scss'),
      '@org/design-tokens/scss': path.resolve(__dirname, '../design-tokens/src/lib/scss/index.scss'),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        // Auto-inject SCSS token references into every SFC <style lang="scss">
        additionalData: `@use "@org/design-tokens/scss" as tokens;\n`,
        loadPaths: [path.resolve(__dirname, '../design-tokens/src/lib/scss')],
      },
    },
  },
});
