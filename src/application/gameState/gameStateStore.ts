import type {
  GameModeName,
  GameState,
} from '@classicalmoser/prevail-rules/domain';
import type { GameStateChange, GameStateSubscriber } from '@ports';
import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import { createStore, reconcile, unwrap } from 'solid-js/store';

/**
 * One snapshot on its way into the store: the state, and which game and mode
 * it belongs to. Built by the engine's listener and by the seat session
 * (`ingestSeatSnapshot`, `ingestFoldedGameState`); read only by `ingest`.
 */
interface GameStateIngest {
  /** The game the snapshot is of. */
  gameId: string;
  /** The game's mode, which fixes the board size. */
  gameMode: GameModeName;
  /** The authoritative state to show. */
  gameState: GameState;
}

/**
 * The handle on the one copy of the game the page shows. `createCore` builds it
 * once at the composition root, and it lives as long as the app. Its writers
 * are `setSubscribedGame`, `ingest` and `clear`; the accessors only read.
 */
interface GameStateStore {
  /** Which game the UI follows; also keeps {@link engineSubscriber} identity in sync for runner filtering. */
  setSubscribedGame: (gameId: string, gameMode: GameModeName) => void;
  /** Sole write path for authoritative snapshots (local engine today; future WS later). */
  ingest: (change: GameStateIngest) => void;
  /** Forget the state, so no board is drawn; the subscribed game stays. */
  clear: () => void;
  /**
   * The game as last ingested; `undefined` before the first snapshot or after
   * `clear`.
   */
  state: Accessor<GameState | undefined>;
  /** The subscribed game's id; `''` before one is set. */
  gameId: Accessor<string>;
  /** The subscribed game's mode; `'mini'` before one is set. */
  gameMode: Accessor<GameModeName>;
  /**
   * Engine port listener. `gameId` / `gameMode` fields are mutated by {@link setSubscribedGame}
   * so `startNewGame` identity checks see current subscription.
   */
  engineSubscriber: GameStateSubscriber;
}

/**
 * Reconcile a snapshot without treating an `id` field as row identity.
 * Solid defaults `key` to `"id"`. Passing undefined is the same as omitting
 * it, so the default still applies. Null is the switch that turns keying off.
 * GameState rows are not identified that way.
 */
// Called by `ingest` for every snapshot, so the board updates in place: only
// what changed in the game notifies a reader.
function reconcileStoredGameState(
  next: GameState,
): (state: GameState | undefined) => GameState {
  // `key: null` turns row identity off: a unit or card is not the row its `id`
  // says it is across states.
  const options = {
    // oxlint-disable-next-line unicorn/no-null -- ReconcileOptions.key is string | null
    key: null,
  };
  const reconciler = reconcile(next, options);
  // A writer for `setStore` that merges the snapshot into the held state.
  return reconciler;
}

/**
 * What the store holds. Written only through the three writers on
 * `GameStateStore`.
 */
interface StoreShape {
  /** The subscribed game's id. */
  gameId: string;
  /** The subscribed game's mode. */
  gameMode: GameModeName;
  /** The authoritative state, or `undefined` while none has arrived. */
  gameState: GameState | undefined;
}

/**
 * Authoritative GameState holder with a single ingest seam.
 * Local engine and a future transport both call {@link GameStateStore.ingest}.
 */
const createGameStateStore = (): GameStateStore => {
  // The store owns the state: `setStore` stays inside this function, so the
  // three writers below are the only way in.
  const [store, setStore] = createStore<StoreShape>({
    gameId: '',
    gameMode: 'mini',
    gameState: undefined,
  });

  // The local rules engine pushes each new state to this listener, so the
  // page shows what the engine did without being asked.
  const engineSubscriber: GameStateSubscriber = {
    gameId: '',
    gameMode: 'mini',
    onGameStateChange: (_change: GameStateChange) => {
      /* Assigned below after ingest is defined. */
    },
    // TODO(wrong): a fault in the engine's listener is only logged; the player sees a board that stopped updating with no word. DESIGN: a `console.error` is a log, not a handling. Settle by surfacing it as a fault the page shows, or by letting it throw to the engine's caller.
    onError: (error: Error) => {
      console.error(error);
    },
  };

  const ingest = (change: GameStateIngest): void => {
    // Adopt subscription identity from seat snapshots (do not silently drop).
    // A snapshot for another game or mode than the one followed is adopted, not
    // refused.
    // TODO(wrong): this logs the mismatch with `console.error` and then follows it. A snapshot for a game the page did not ask for is a fault, and a log is not a handling (DESIGN). Settle by refusing a snapshot whose identity differs, with `setSubscribedGame` the one way to change it.
    if (change.gameId !== store.gameId || change.gameMode !== store.gameMode) {
      console.error('[gameState] ingest adopting subscription', {
        from: { gameId: store.gameId, gameMode: store.gameMode },
        to: { gameId: change.gameId, gameMode: change.gameMode },
      });
      setStore({ gameId: change.gameId, gameMode: change.gameMode });
      engineSubscriber.gameId = change.gameId;
      engineSubscriber.gameMode = change.gameMode;
    }
    // The new state replaces the old in place, so readers of unchanged parts
    // are not told.
    setStore('gameState', reconcileStoredGameState(change.gameState));
  };

  // Engine callback, not a Solid tracked scope — ingest closes over the store.
  // eslint-disable-next-line solid/reactivity -- external subscriber wire-up
  engineSubscriber.onGameStateChange = (change: GameStateChange): void => {
    ingest(change);
  };

  // Drops the board when the page leaves a game, so a later table does not
  // flash the last one's units.
  const clear = (): void => {
    setStore('gameState', undefined);
  };

  const setSubscribedGame = (gameId: string, gameMode: GameModeName): void => {
    // Following a different game or mode starts from nothing: the old board
    // must
    // not be drawn under the new game's name.
    const identityChanged =
      store.gameId !== gameId || store.gameMode !== gameMode;
    setStore({ gameId, gameMode });
    engineSubscriber.gameId = gameId;
    engineSubscriber.gameMode = gameMode;
    if (identityChanged) {
      setStore('gameState', undefined);
    }
  };

  /**
   * Read the store path directly — do not wrap in `createMemo`.
   * A memoized `store.gameState` keeps the same proxy identity across
   * `reconcile`, so dependents that only track that memo never see folds
   * (remaining commands, legal options, etc. stay stale).
   */
  const state: Accessor<GameState | undefined> = () => store.gameState;
  // The id and mode are plain strings that change rarely, so a memo lets
  // readers skip a re-run when a snapshot leaves them as they were.
  const gameId: Accessor<string> = createMemo(() => store.gameId);
  const gameMode: Accessor<GameModeName> = createMemo(() => store.gameMode);

  // The handle callers receive: writers and read-only accessors, never the
  // setter.
  const storeValue: GameStateStore = {
    setSubscribedGame,
    ingest,
    clear,
    state,
    gameId,
    gameMode,
    engineSubscriber,
  };
  return storeValue;
};

/**
 * Deep plain clone for prevail-rules pure functions / applyEvent.
 * Store proxies break array membership / trait checks in rules code.
 */
// TODO(composition): the same unwrap as `cloneDraft` in domain, which `@selection` calls, so two unwraps leave the store. See the TODO(composition) on `legalDestinationsForUnit` and on `cloneDraft`. Compared: this uses Solid's `unwrap` then `structuredClone`; `cloneDraft` walks by hand then `structuredClone`; neither throws.
function plainGameState(state: GameState): GameState {
  // Solid's own wrapper is removed first, so what is cloned is the game and not
  // the store's tracking.
  const unwrapped = unwrap(state);
  const plain = structuredClone(unwrapped);
  // The rules package gets a plain copy that nothing reactive can see or
  // change.
  return plain;
}

export {
  type GameStateIngest,
  type GameStateStore,
  createGameStateStore,
  plainGameState,
};
