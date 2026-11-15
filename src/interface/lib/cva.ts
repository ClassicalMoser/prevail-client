import { defineConfig } from 'cva';
import { twMerge } from 'tailwind-merge';

/**
 * Class variants for the components, with conflicting Tailwind classes merged
 * so the last one given wins: `cva` for a variant set, `cx` to join classes,
 * `compose` to combine variant sets (used by no one).
 */
// TODO(wrong): `twMerge` runs with its default config, which does not know the project's utilities (`raised`, `record`, `lifted`, `metal-*`, `ground-*`, `texture-*`); it can drop or keep the wrong one when two clash. What would settle it: `extendTailwindMerge` with the utilities' groups.
export const { cva, cx, compose } = defineConfig({
  hooks: {
    onComplete: (className) => twMerge(className),
  },
});
