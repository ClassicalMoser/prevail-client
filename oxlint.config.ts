import type { OxlintConfig } from 'oxlint';
import { createOxlintConfig } from 'classicalmoser-oxlint-config';
import { boundaries } from './boundaries.ts';
import { interfaceRulesValueDebt } from './oxlint/legacyDebt.config.ts';

const base = createOxlintConfig({
  jsx: 'solid',
  boundaries,
});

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

const config: OxlintConfig = {
  ...base,
  overrides: [
    ...(base.overrides ?? []),
    { files: ['src/**'], rules: restrict([testDoubles]) },
    { files: ['src/domain/**'], rules: restrict([testDoubles, reactive]) },
    {
      files: ['src/interface/**'],
      rules: restrict([testDoubles, rulesValues]),
    },
    { files: interfaceRulesValueDebt, rules: restrict([testDoubles]) },
    // A spec may use the doubles; the doubles are built from the ports.
    {
      files: ['src/**/*.test.ts', 'src/testing/**'],
      rules: { 'no-restricted-imports': 'off' },
    },
  ],
};

export default config;
