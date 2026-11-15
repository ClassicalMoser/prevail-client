import path from 'node:path';
import { boundaries } from './boundaries.ts';
import oxfmt from './oxfmt.config.ts';
import oxlint from './oxlint.config.ts';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite-plus';
import solid from 'vite-plugin-solid';

const repoRoot = path.resolve(import.meta.dirname, '..');
const linkedPrevailRules = path.join(repoRoot, 'prevail-rules');

/** Each boundary's alias names its directory, so the layer table is the one list of them. */
const srcAliases = Object.fromEntries(
  boundaries.map(({ alias, dir }) => [
    alias,
    path.resolve(import.meta.dirname, 'src', dir),
  ]),
);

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
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
  },
  fmt: {
    extends: [oxfmt],
  },
  lint: {
    extends: [oxlint],
  },
  resolve: {
    alias: srcAliases,
  },
});
