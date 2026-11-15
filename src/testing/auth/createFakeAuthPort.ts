import type { AuthPort, AuthState } from '@ports';

/** An auth port whose session the test sets, and what the client asked of it. */
interface FakeAuthPort {
  /** The port to hand to code under test, in place of the real adapter. */
  authPort: AuthPort;
  /** Change the session, and tell every subscriber, as a login or a lapse would. */
  setState: (state: AuthState) => void;
  /** The token every request receives; undefined is a session that cannot produce one. */
  setToken: (token: string | undefined) => void;
  /** How many times the client started a login, and ended the session. */
  logins: () => number;
  /** How many times the client ended the session. */
  logouts: () => number;
}

/** A signed-in session. Most tests only need someone there. */
const SIGNED_IN: AuthState = {
  isAuthenticated: true,
  isLoading: false,
  authUser: { email: 'player@example.test' },
};

/** Build an auth port, signed in with a fixed token, until the test says otherwise. */
// TODO(composition): no spec uses `createFakeAuthPort` (searched src/ for it; only the two socket fakes are used). Settle by a spec of `useAuth` that uses it, or by removing it.
function createFakeAuthPort(initial: AuthState = SIGNED_IN): FakeAuthPort {
  // The subscribers a real port would notify when the session changes.
  const listeners = new Set<() => void>();

  // The session's whole state, held in one place so a test can set it and
  // read what the client did.
  const session: {
    state: AuthState;
    token: string | undefined;
    logins: number;
    logouts: number;
  } = { state: initial, token: 'test-access-token', logins: 0, logouts: 0 };

  const authPort: AuthPort = {
    getState: () => session.state,
    subscribe: (onStoreChange) => {
      listeners.add(onStoreChange);
      return () => {
        listeners.delete(onStoreChange);
      };
    },
    // Every request gets the fixed token, whatever scopes or refresh it asks
    // for: no spec here depends on those.
    getAccessToken: () => Promise.resolve(session.token),
    login: () => {
      session.logins += 1;
      return Promise.resolve();
    },
    logout: () => {
      session.logouts += 1;
      return Promise.resolve();
    },
  };

  const fake: FakeAuthPort = {
    authPort,
    setState: (state) => {
      session.state = state;

      // A login or a lapse tells every listener, as the real port does.
      for (const listener of listeners) {
        listener();
      }
    },
    setToken: (token) => {
      session.token = token;
    },
    logins: () => session.logins,
    logouts: () => session.logouts,
  };
  // The caller gets the port and the controls to play the session.
  return fake;
}

export { createFakeAuthPort, type FakeAuthPort };
