import { QueryClient } from '@tanstack/solid-query';
import {
  createInMemoryEventStreamStorage,
  createInMemoryGameStorage,
  createInMemoryRoundSnapshotStorage,
} from '@classicalmoser/prevail-rules/application';
import type {
  AuthPort,
  EngineStorage,
  LocalGameSupplies,
  ServerPorts,
} from '@ports';
import { createAuth0Port, createServerPorts } from '@infrastructure';
import { createLocalGameSupplies } from './localGameSupplies';

/** The five singletons the root builds once and the shell hands down. */
interface AppDependencies {
  /** The session, signed in or not. */
  authPort: AuthPort;
  /** Every server call and socket. */
  serverPorts: ServerPorts;
  /** Storage for the local rules engine, behind its port. */
  engineStorage: EngineStorage;
  /** The local game's random source and starter armies. */
  localGame: LocalGameSupplies;
  /** The query cache every query and mutation hook shares. */
  queryClient: QueryClient;
}

/**
 * Build the session-stable port singletons exactly once, before the app renders.
 * The async auth port is resolved here at the composition root rather than inside
 * the component tree, so the rest of the app consumes plain (non-reactive) singletons.
 */
async function initializeAppDependencies(): Promise<AppDependencies> {
  // The session is found out first, so no server call is made before the app
  // knows whether the player is signed in.
  const authPort = await createAuth0Port();

  // Server calls take their token from the session when they are made, so a
  // player who signs in later is served with no rebuild.
  // The getter is passed whole, not wrapped, so a 401 retry's `{ refresh }`
  // reaches the session and asks for a fresh token rather than the one the
  // server just refused.
  const serverPorts = createServerPorts(authPort.getAccessToken);

  // The local game's storage is the rules package's own in-memory storage:
  // it holds a game only while the page lives, which is all the tutorial
  // needs, and it needs no session.
  const engineStorage: EngineStorage = {
    gameStorage: createInMemoryGameStorage(),
    eventStreamStorage: createInMemoryEventStreamStorage(),
    roundSnapshotStorage: createInMemoryRoundSnapshotStorage(),
  };

  // Which random source and which armies the local game uses is chosen here,
  // not in application.
  const localGame = createLocalGameSupplies();

  // The one cache every query and mutation hook shares. Its two refetch
  // defaults are written down because pages lean on them: a query refetches
  // when the window regains focus and when the network returns. `useArmyEditor`
  // shows no spinner on such a background refetch of an army already open.
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { refetchOnWindowFocus: true, refetchOnReconnect: true },
    },
  });

  const dependencies = {
    authPort,
    serverPorts,
    engineStorage,
    localGame,
    queryClient,
  };

  // The caller (`src/index.tsx`) hands them to `AppShell`; nothing else holds them.
  return dependencies;
}

export { type AppDependencies, initializeAppDependencies };
