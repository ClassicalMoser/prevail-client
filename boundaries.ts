import type { BoundaryConfig } from 'eslint-plugin-import-boundaries';

/**
 * The hexagonal dependency rule, as import edges. Domain depends on nothing of
 * ours. Application depends on domain and ports. Infrastructure implements
 * ports. Interface depends on application, and reads port types for the
 * presentation contract. Only composition sees an adapter and the application
 * it is plugged into. LAYERS.md says what each layer is for.
 */
export const boundaries: BoundaryConfig[] = [
  {
    identifier: '@assets',
    dir: 'assets',
    alias: '@assets',
  },
  {
    identifier: '@domain',
    dir: 'domain',
    alias: '@domain',
  },
  {
    identifier: '@ports',
    dir: 'ports',
    alias: '@ports',
    // Contracts name domain types; they call nothing.
    allowTypeImportsFrom: ['@domain'],
  },
  {
    identifier: '@application',
    dir: 'application',
    alias: '@application',
    allowImportsFrom: ['@domain', '@ports'],
  },
  {
    identifier: '@infrastructure',
    dir: 'infrastructure',
    alias: '@infrastructure',
    allowImportsFrom: ['@domain', '@ports'],
  },
  {
    identifier: '@interface',
    dir: 'interface',
    alias: '@interface',
    // A presentation adapter: it talks to application, and reads the port types it renders.
    allowImportsFrom: ['@application', '@assets'],
    allowTypeImportsFrom: ['@ports'],
  },
  {
    identifier: '@composition',
    dir: 'composition',
    alias: '@composition',
    allowImportsFrom: [
      '@domain',
      '@ports',
      '@application',
      '@infrastructure',
      '@interface',
    ],
  },
];
