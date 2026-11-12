import type { OxlintConfig } from 'oxlint';
import { createOxlintConfig } from 'classicalmoser-oxlint-config';
import { boundaries } from './boundaries.ts';
import { interfaceRulesValueDebt } from './oxlint/legacyDebt.config.ts';

const base = createOxlintConfig({
  jsx: 'solid',
  boundaries,
});

const config: OxlintConfig = {
  ...base,
  overrides: [
    ...(base.overrides ?? []),
    {
      // Domain is pure: no reactivity, no queries, no router.
      files: ['src/domain/**'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: ['solid-js', 'solid-js/*', '@tanstack/*'],
                message:
                  'Domain is pure functions and types. State and queries belong in application.',
              },
            ],
          },
        ],
      },
    },
    {
      // Interface reads rules values through application, which owns what the player is offered.
      files: ['src/interface/**'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: [
                  '@classicalmoser/prevail-rules',
                  '@classicalmoser/prevail-rules/*',
                ],
                allowTypeImports: true,
                message:
                  'Interface takes rules values from application. A type import is fine.',
              },
            ],
          },
        ],
      },
    },
    {
      files: interfaceRulesValueDebt,
      rules: { 'no-restricted-imports': 'off' },
    },
  ],
};

export default config;
