import { createFakeEngineStorage, createFakeLocalGameSupplies } from '@testing';
import { createCore } from './bootstrap';

/**
 * What the local game core gives the home page: a tutorial game that is
 * started and held, so the page has a board to draw. The engine runs for real
 * on the in-memory storage; only the page is absent.
 */
describe('createCore function', () => {
  it('starts a tutorial game and holds its state for the page', async () => {
    expect.hasAssertions();

    // A core on fresh storage, as the app mounts it.
    const core = createCore(
      createFakeEngineStorage(),
      createFakeLocalGameSupplies(),
    );

    // Before a game starts the page has nothing to draw.
    expect(core.game.hasGameState()).toBe(false);

    // The home page's tutorial button starts the tutorial game.
    await core.startNewGame('tutorial');

    // The engine pushed the new game's state into the store the page reads,
    // and the board it holds has cells to draw.
    expect(core.game.hasGameState()).toBe(true);
    expect(Object.keys(core.game.boardCells()).length).toBeGreaterThan(0);
  }, 1000);
});
