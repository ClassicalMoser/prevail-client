import type { AuthPort, AuthState } from '@ports';

/** An auth port whose session the test sets, and what the client asked of it. */
interface FakeAuthPort {
  authPort: AuthPort;
  /** Change the session, and tell every subscriber, as a login or a lapse would. */
  setState: (state: AuthState) => void;
  /** The token every request receives; undefined is a session that cannot produce one. */
  setToken: (token: string | undefined) => void;
  /** How many times the client started a login, and ended the session. */
  logins: () => number;
  logouts: () => number;
}

/** A signed-in session with no roles. Most tests only need someone there. */
const SIGNED_IN: AuthState = {
  isAuthenticated: true,
  isLoading: false,
  authUser: { email: 'player@example.test', roles: [] },
};

/** Build an auth port, signed in with a fixed token, until the test says otherwise. */
function createFakeAuthPort(initial: AuthState = SIGNED_IN): FakeAuthPort {
  const listeners = new Set<() => void>();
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
    getAccessToken: () => Promise.resolve(session.token),
    login: () => {
      session.logins += 1;
    },
    logout: () => {
      session.logouts += 1;
    },
  };

  const fake: FakeAuthPort = {
    authPort,
    setState: (state) => {
      session.state = state;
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
  return fake;
}

export { createFakeAuthPort, type FakeAuthPort };
