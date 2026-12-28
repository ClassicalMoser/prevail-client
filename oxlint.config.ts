import type { OxlintConfig } from 'oxlint';
import { createOxlintConfig } from '@classicalmoser/oxlint-config';
import { boundaries } from './boundaries.ts';

const shared = createOxlintConfig({
  jsx: 'solid',
  boundaries,
});

/**
 * Within a layer a module imports by relative path, however far up. The plugin
 * defaults to turning a path that climbs past one `../` into the layer's alias.
 * It still requires the alias for a file at its layer's root or a folder
 * directly under it, which no option turns off.
 */
const anyRelativeDepth = 100;

const base: OxlintConfig = {
  ...shared,
  overrides: shared.overrides?.map((override) => {
    const enforce = override.rules?.['import-boundaries/enforce'];
    if (!Array.isArray(enforce)) {
      return override;
    }
    const [severity, options] = enforce;
    return {
      ...override,
      rules: {
        ...override.rules,
        'import-boundaries/enforce': [
          severity,
          { ...options, maxRelativeDepth: anyRelativeDepth },
        ],
      },
    };
  }),
};

/** Test doubles stand in for adapters in a spec; production code uses the real ones. */
const testDoubles = {
  group: ['@testing', '@testing/*'],
  message:
    'Test doubles are for specs. Production code receives adapters from composition.',
};

/** Domain is pure: no reactivity, no queries, no router. */
const reactive = {
  group: ['solid-js', 'solid-js/*', '@tanstack/*'],
  message:
    'Domain is pure functions and types. State and queries belong in application.',
};

/** Interface reads rules values through application, which owns what the player is offered. */
const rulesValues = {
  group: ['@classicalmoser/prevail-rules', '@classicalmoser/prevail-rules/*'],
  allowTypeImports: true,
  message:
    'Interface takes rules values from application. A type import is fine.',
};

/**
 * Each override restates the whole restriction for its files: a later override
 * replaces an earlier one's setting for the same rule rather than adding to it.
 */
const restrict = (patterns: object[]): OxlintConfig['rules'] => ({
  'no-restricted-imports': ['error', { patterns }],
});

/** The spec files of a layer: `.test.ts` and `.test.tsx` both count. */
const specOverrides = (layer: string, patterns: object[]) =>
  ['ts', 'tsx'].map((extension) => ({
    files: [`${layer}/*.test.${extension}`],
    rules: restrict(patterns),
  }));

/**
 * A file is named in camelCase, or PascalCase where it holds a component. The
 * shared config takes one case only, so the rule is set here. A `.d.ts` keeps
 * the name its tool gives it (`vite-env.d.ts`).
 */
const filenameCase: OxlintConfig['rules'] = {
  'unicorn/filename-case': [
    'error',
    {
      cases: { camelCase: true, pascalCase: true },
      ignore: [String.raw`\.d\.ts$`],
    },
  ],
};

const config: OxlintConfig = {
  ...base,
  rules: { ...base.rules, ...filenameCase },
  overrides: [
    ...(base.overrides ?? []),
    { files: ['src/**'], rules: restrict([testDoubles]) },
    { files: ['src/domain/**'], rules: restrict([testDoubles, reactive]) },
    {
      files: ['src/interface/**'],
      rules: restrict([testDoubles, rulesValues]),
    },
    // A spec may use the doubles; the doubles are built from the ports. Every other restriction of its layer stands.
    ...specOverrides('src/**', []),
    ...specOverrides('src/domain/**', [reactive]),
    ...specOverrides('src/interface/**', [rulesValues]),
    // The doubles stand in for adapters, so they may import what a spec may.
    { files: ['src/testing/**'], rules: { 'no-restricted-imports': 'off' } },
    // The shared config lifts layer edges for `.test.ts` only; a `.test.tsx` spec is a spec too.
    {
      files: ['src/**/*.test.tsx'],
      jsPlugins: ['eslint-plugin-import-boundaries'],
      rules: {
        'import-boundaries/enforce': [
          'error',
          {
            rootDir: 'src',
            boundaries,
            enforceBoundaries: false,
            maxRelativeDepth: anyRelativeDepth,
          },
        ],
      },
    },
  ],
};

export default config;
