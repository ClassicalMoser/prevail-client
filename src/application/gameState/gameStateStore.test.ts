import { createEmptyGameState } from '@classicalmoser/prevail-rules/domain';
import { createRoot } from 'solid-js';

import { createGameStateStore } from './gameStateStore';

describe('createGameStateStore function', () => {
  it('shows a snapshot of the game it follows', () => {
    expect.hasAssertions();
    createRoot((dispose) => {
      const store = createGameStateStore();
      // An empty mini game stands in for any state: the store holds what it
      // is given and reads nothing inside it.
      const state = createEmptyGameState('mini');
      store.setSubscribedGame('game-1', 'mini');
      store.ingest({ gameId: 'game-1', gameMode: 'mini', gameState: state });

      expect([store.gameId(), store.state() === undefined]).toStrictEqual([
        'game-1',
        false,
      ]);
      dispose();
    });
  }, 1000);

  it('refuses a snapshot of a game it does not follow, naming both', () => {
    expect.hasAssertions();
    createRoot((dispose) => {
      const store = createGameStateStore();
      store.setSubscribedGame('game-1', 'mini');
      const stray = {
        gameId: 'game-2',
        gameMode: 'mini' as const,
        gameState: createEmptyGameState('mini'),
      };

      expect(() => {
        store.ingest(stray);
      }).toThrow(
        'A snapshot of game game-2 (mini) reached the store, which follows game game-1 (mini).',
      );
      dispose();
    });
  }, 1000);
});
