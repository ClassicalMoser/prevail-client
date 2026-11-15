import path from 'node:path';
import oxfmt from './oxfmt.config.ts';
import oxlint from './oxlint.config.ts';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite-plus';
import solid from 'vite-plugin-solid';

const repoRoot = path.resolve(import.meta.dirname, '..');
const linkedPrevailRules = path.join(repoRoot, 'prevail-rules');

export default defineConfig({
  plugins: [solid(), tailwindcss()],
  // Must match src-tauri/tauri.conf.json build.devUrl (Tauri runs `pnpm dev` before the app loads).
  server: {
    port: 1420,
    strictPort: true,
    // Linked `file:../...` packages live outside this app root; allow serving their sources/build output.
    fs: {
      allow: [path.resolve(import.meta.dirname), linkedPrevailRules],
    },
  },
  test: {
    environment: 'node',
    globals: true,
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
  fmt: {
    extends: [oxfmt],
  },
  lint: {
    extends: [oxlint],
  },
  resolve: {
    alias: {
      '@assets': path.resolve(import.meta.dirname, 'src/assets/'),
      '@application': path.resolve(import.meta.dirname, 'src/application/'),
      '@ports': path.resolve(import.meta.dirname, 'src/ports/'),
      '@utils': path.resolve(import.meta.dirname, 'src/domain/utils/'),
      '@gameState': path.resolve(import.meta.dirname, 'src/domain/gameState/'),
      '@authoring': path.resolve(import.meta.dirname, 'src/domain/authoring/'),
      '@cards': path.resolve(import.meta.dirname, 'src/domain/cards/'),
      '@botVsBot': path.resolve(import.meta.dirname, 'src/domain/botVsBot/'),
      '@stateViews': path.resolve(
        import.meta.dirname,
        'src/domain/stateViews/',
      ),
      '@selection': path.resolve(import.meta.dirname, 'src/domain/selection/'),
      '@board': path.resolve(import.meta.dirname, 'src/domain/board/'),
      '@hints': path.resolve(import.meta.dirname, 'src/domain/hints/'),
      '@labels': path.resolve(import.meta.dirname, 'src/domain/labels/'),
      '@interface': path.resolve(import.meta.dirname, 'src/interface/'),
      '@testing': path.resolve(import.meta.dirname, 'src/testing/'),
      '@composition': path.resolve(import.meta.dirname, 'src/composition/'),
      '@infrastructure': path.resolve(
        import.meta.dirname,
        'src/infrastructure/',
      ),
      '@infrastructure/*': path.resolve(
        import.meta.dirname,
        'src/infrastructure/*',
      ),
    },
  },
});
