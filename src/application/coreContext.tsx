import { createContext, useContext } from 'solid-js';
import type { EngineStorage, LocalGameSupplies } from '@ports';
import type { JSX, ParentProps } from 'solid-js';
import { createCore } from './bootstrap';
import type { Core } from './bootstrap';

/** The one local game core: made by `CoreProvider`, read by `useCore`. */
const CoreContext = createContext<Core>();

/**
 * Mount the local game core once, on the engine storage and the local game's supplies
 * composition built. Both are session-stable, so they are read once at mount.
 */
const CoreProvider = (
  props: ParentProps<{
    engineStorage: EngineStorage;
    localGame: LocalGameSupplies;
  }>,
): JSX.Element => {
  // The core is built once and never replaced: swapping the engine mid-game
  // would orphan the game on screen, so the storage and supplies props are read only here.
  // eslint-disable-next-line solid/reactivity -- a constant singleton, read once at mount
  const value = createCore(props.engineStorage, props.localGame);

  // Everything under the provider shares this one game.
  return (
    <CoreContext.Provider value={value}>{props.children}</CoreContext.Provider>
  );
};

/**
 * The local game core for the page asking. Throws outside a `CoreProvider`:
 * a page without a core is a wiring fault in composition, not an absence.
 * Called by the home page and the local play page.
 */
const useCore = (): Core => {
  const value = useContext(CoreContext);

  // No provider above: the app was mounted without its core.
  if (value === undefined) {
    throw new Error('useCore must be used within a CoreProvider');
  }

  // The caller gets the app's one core.
  return value;
};

export { CoreProvider, useCore };
