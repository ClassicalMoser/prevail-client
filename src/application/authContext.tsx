import type { AuthPort, AuthState } from '@ports';
import {
  createContext,
  createSignal,
  onCleanup,
  onMount,
  useContext,
} from 'solid-js';

/**
 * The auth port is a session-stable singleton built once at the composition root.
 * Reactivity lives inside the port (auth state via subscribe), not in the context
 * value, so the provider is mounted with a constant in composition.
 */
const AuthContext = createContext<AuthPort>();

/**
 * The auth port itself, for code that needs a token. Throws outside the
 * provider: a missing port is a wiring fault in composition, not an absence.
 * Read by `useAuth` here; the server ports take their token getter in
 * composition instead.
 */
const useAuthPort = (): AuthPort => {
  const value = useContext(AuthContext);

  // No provider above: the app was mounted without its auth port.
  if (value === undefined) {
    throw new Error('useAuthPort must be used within an AuthContext.Provider');
  }
  return value;
};

/**
 * What a page shows of the session: whether the player is signed in, whether
 * that is still being found out, who they are, and how to sign in or out.
 */
interface AuthViewModel {
  /** Whether a player is signed in. */
  isAuthenticated: () => boolean;
  /** Whether the session is still being found out; show no verdict yet. */
  isLoading: () => boolean;
  /** The signed-in player, if any. */
  authUser: () => AuthState['authUser'];
  /** A token for a server call; undefined means signed out. */
  getAccessToken: AuthPort['getAccessToken'];
  /**
   * Start the interactive sign-in. Never rejects: a failure to start it is in
   * the session's `fault`, which the port records, so a click handler may pass
   * this straight to `onClick`.
   */
  login: () => Promise<void>;
  /** End the session. Never rejects, for the reason `login` does not. */
  logout: () => Promise<void>;
}

/**
 * The session as accessors, for a component that shows who is signed in.
 * Read by `AppNav`, `HomeHero` and the card browser page. Throws outside the
 * provider.
 */
// What this hook owns: one signal, a copy of the port's state, written only by
// the port's subscription below. It lives as long as the component that called
// the hook. The port owns the truth; the signal is a view of it.
// TODO(composition): each caller makes its own signal and its own subscription to the one port. Settle by one shared signal in the provider, as `AuthContext` already holds one port.
const useAuth = (): AuthViewModel => {
  const port = useAuthPort();

  // Read once, now, so the first paint shows the session as it already is.
  const [state, setState] = createSignal(port.getState());

  // The subscription keeps the signal in step with the port, which changes
  // from outside Solid (a login redirect, a token expiry). A memo would not
  // do: nothing reactive changes, so there is nothing for it to track.
  // TODO(wrong): the state is read at setup but the subscription starts on mount, so a change between the two is missed until the next one. Settle by setting the signal from the port as the subscription starts.
  onMount(() => {
    const unsubscribe = port.subscribe(() => setState(port.getState()));
    onCleanup(unsubscribe);
  });

  // A sign-in or sign-out the port could not start has already put its fault in
  // the port's state. This is where the browser's click lands, so the rejection
  // ends here and does not become an unhandled one.
  async function settleRedirect(start: Promise<void>): Promise<void> {
    try {
      await start;
    } catch {
      // The fault is in `AuthState.fault`; there is nothing more to do here.
    }
  }

  // The caller gets accessors over the signal, and the port's own sign-in,
  // sign-out and token calls bound so they keep their meaning when passed on.
  return {
    isAuthenticated: () => state().isAuthenticated,
    isLoading: () => state().isLoading,
    authUser: () => state().authUser,
    getAccessToken: port.getAccessToken.bind(port),
    login: () => settleRedirect(port.login()),
    logout: () => settleRedirect(port.logout()),
  };
};

export { AuthContext, useAuthPort, type AuthViewModel, useAuth };
