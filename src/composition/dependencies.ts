import type {
  AuthPort,
  EngineStorage,
  LocalGameSupplies,
  ServerPorts,
} from '@ports';
import {
  createAuth0Port,
  createEngineStorage,
  createServerPorts,
} from '@infrastructure';
import { createLocalGameSupplies } from './localGameSupplies';

/** The four singletons the root builds once and the shell hands down. */
interface AppDependencies {
  /** The session, signed in or not. */
  authPort: AuthPort;
  /** Every server call and socket. */
  serverPorts: ServerPorts;
  /** Storage for the local rules engine, behind its port. */
  engineStorage: EngineStorage;
  /** The local game's random source and starter armies. */
  localGame: LocalGameSupplies;
}

// TODO(composition): the dependencies live in a module global that `src/index.tsx` ignores the return value of and `AppShell` reads back through `appDependencies`; the value could be passed to the shell as a prop. Settle by passing it, which also removes the throw below.
const dependencyHolder: { value?: AppDependencies } = {};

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

  // The local game's storage is in memory and needs no session.
  const engineStorage = createEngineStorage();

  // Which random source and which armies the local game uses is chosen here,
  // not in application.
  const localGame = createLocalGameSupplies();

  const dependencies = { authPort, serverPorts, engineStorage, localGame };

  // Held so `AppShell` can read them back when it mounts.
  dependencyHolder.value = dependencies;

  // The caller gets the four singletons, the same ones `appDependencies`
  // answers afterward.
  return dependencies;
}

/** Read the singletons built by {@link initializeAppDependencies}. */
function appDependencies(): AppDependencies {
  const dependencies = dependencyHolder.value;

  // Asked before the root finished building: a wiring fault in startup order,
  // not an absence the shell could answer.
  if (dependencies === undefined) {
    throw new Error(
      'App dependencies accessed before initializeAppDependencies() resolved.',
    );
  }

  // The caller gets the singletons built at startup.
  return dependencies;
}

export { type AppDependencies, initializeAppDependencies, appDependencies };
