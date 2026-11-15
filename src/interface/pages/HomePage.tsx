import { useCore } from '@application';
import { createSignal } from 'solid-js';
import type { JSX } from 'solid-js';
import { HomeHero } from './home/HomeHero';
import { HomeTutorial } from './home/HomeTutorial';

/**
 * The front page: the hero, and a local tutorial board. Mounted by `routeTree`
 * at `/`. It calls `useCore` to start the tutorial game and reads
 * `core.game.hasGameState`, `board` and `boardCells`, which it hands to
 * `HomeTutorial` with the start callback and the `starting` flag.
 */
export function HomePage(): JSX.Element {
  const core = useCore();

  // The one signal here: whether the tutorial is starting, so the button can
  // say so and refuse a second press.
  const [starting, setStarting] = createSignal(false);

  const run = async (): Promise<void> => {
    setStarting(true);
    try {
      await core.startNewGame('tutorial');
    } catch (error) {
      // TODO(wrong): a failed start is only logged, so the visitor presses the button and nothing happens. DESIGN: a `console.error` is not a handling. Settle by showing the fault, as the lobby shows its mutation's error.
      console.error(error);
    } finally {
      setStarting(false);
    }
  };

  const onStartTutorial = (): void => {
    // A second press while the game is starting would restart it.
    if (starting()) {
      return;
    }
    // Fire-and-forget from a sync click handler.
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- click handler
    run();
  };

  return (
    // One `<main>` for the page; the hero holds its `h1`.
    <main>
      <HomeHero />
      <HomeTutorial
        hasGameState={core.game.hasGameState}
        board={core.game.board}
        cells={core.game.boardCells}
        onStartTutorial={onStartTutorial}
        starting={starting}
      />
    </main>
  );
}
