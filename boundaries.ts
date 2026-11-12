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
  // Domain: pure functions and types, in inner layers. Each imports only those before it.
  {
    identifier: '@utils',
    dir: 'domain/utils',
    alias: '@utils',
    // Generic helpers with no game in them.
  },
  {
    identifier: '@gameState',
    dir: 'domain/gameState',
    alias: '@gameState',
    allowImportsFrom: ['@utils'],
    // Readings of a game state: a unit's identity, a cell's view, the outcome, the phase, sides and facings in words.
  },
  {
    identifier: '@authoring',
    dir: 'domain/authoring',
    alias: '@authoring',
    allowImportsFrom: ['@utils', '@gameState'],
    // Card and army drafts: defaults, recovery from a stored card, validation, army costs and limits.
  },
  {
    identifier: '@cards',
    dir: 'domain/cards',
    alias: '@cards',
    allowImportsFrom: ['@utils', '@gameState', '@authoring'],
    // The card browser's filters, marks and face details.
  },
  {
    identifier: '@botVsBot',
    dir: 'domain/botVsBot',
    alias: '@botVsBot',
    allowImportsFrom: ['@utils', '@gameState'],
    // When a bot-vs-bot watch may step, and what its last step says.
  },
  {
    identifier: '@stateViews',
    dir: 'domain/stateViews',
    alias: '@stateViews',
    allowImportsFrom: ['@utils', '@gameState'],
    // Views of the table that are not the board or the rail: economy, combat, card slots, orders.
  },
  {
    identifier: '@selection',
    dir: 'domain/selection',
    alias: '@selection',
    allowImportsFrom: ['@utils', '@gameState', '@stateViews'],
    // The seat's staged draft: what a click does, what is highlighted, the choice it builds.
  },
  {
    identifier: '@board',
    dir: 'domain/board',
    alias: '@board',
    allowImportsFrom: ['@utils', '@gameState', '@stateViews', '@selection'],
    // The play board's cells, command marks, and move and card replays.
  },
  {
    identifier: '@hints',
    dir: 'domain/hints',
    alias: '@hints',
    allowImportsFrom: ['@utils', '@gameState', '@stateViews', '@selection'],
    // What the rail tells the player to do next.
  },
  {
    identifier: '@labels',
    dir: 'domain/labels',
    alias: '@labels',
    allowImportsFrom: ['@utils', '@gameState', '@authoring'],
    // Player-facing phrases outside the rail: piles, pressure, choice titles, lobby armies.
  },
  {
    identifier: '@ports',
    dir: 'ports',
    alias: '@ports',
    // Contracts name domain types; they call nothing.
    allowTypeImportsFrom: [
      '@utils',
      '@gameState',
      '@authoring',
      '@cards',
      '@botVsBot',
      '@stateViews',
      '@selection',
      '@board',
      '@hints',
      '@labels',
    ],
  },
  {
    identifier: '@application',
    dir: 'application',
    alias: '@application',
    allowImportsFrom: [
      '@utils',
      '@gameState',
      '@authoring',
      '@cards',
      '@botVsBot',
      '@stateViews',
      '@selection',
      '@board',
      '@hints',
      '@labels',
      '@ports',
      '@testing',
    ],
  },
  {
    identifier: '@infrastructure',
    dir: 'infrastructure',
    alias: '@infrastructure',
    allowImportsFrom: [
      '@utils',
      '@gameState',
      '@authoring',
      '@cards',
      '@botVsBot',
      '@stateViews',
      '@selection',
      '@board',
      '@hints',
      '@labels',
      '@ports',
      '@testing',
    ],
  },
  {
    identifier: '@interface',
    dir: 'interface',
    alias: '@interface',
    // A presentation adapter: it talks to application, and reads the port types it renders.
    allowImportsFrom: ['@application', '@assets', '@testing'],
    allowTypeImportsFrom: ['@ports'],
  },
  {
    identifier: '@testing',
    dir: 'testing',
    alias: '@testing',
    // Test doubles for the ports. Specs only (lint); the engine-storage double delegates to its adapter.
    allowImportsFrom: ['@ports', '@infrastructure'],
  },
  {
    identifier: '@composition',
    dir: 'composition',
    alias: '@composition',
    allowImportsFrom: [
      '@utils',
      '@gameState',
      '@authoring',
      '@cards',
      '@botVsBot',
      '@stateViews',
      '@selection',
      '@board',
      '@hints',
      '@labels',
      '@ports',
      '@application',
      '@infrastructure',
      '@interface',
    ],
  },
];
