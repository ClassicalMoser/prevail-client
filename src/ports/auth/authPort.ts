/** The signed-in user the auth port is willing to show the UI. */
interface AuthUser {
  /**
   * The address the account shows in the header; the only identity the UI
   * reads.
   */
  email: string;
}

/**
 * Session snapshot.
 * `authUser` is absent until a session exists. `isLoading` covers the first resolution.
 */
interface AuthState {
  /**
   * Whether a session exists now. False while `isLoading`, and after a terminal
   * sign-in fault.
   */
  isAuthenticated: boolean;
  /**
   * True until the first session check resolves; pages wait on it before they
   * route a signed-out visitor.
   */
  isLoading: boolean;
  /** Who is signed in; `undefined` when nobody is. */
  authUser: AuthUser | undefined;
  /**
   * What went wrong when the session could not be read at startup (the network,
   * say), or when a sign-in or sign-out could not start. Absent when the last
   * check or call went well. The player is signed out in the first case, but
   * for a reason that is not a sign-out.
   */
  // TODO(composition): nothing shows `fault` yet; the accessibility phase decides where a player is told. Until then the fault is carried and not seen.
  fault?: string;
}

/**
 * Ask the auth adapter for an access token. The server decides what the token
 * may do; the client asks for no scopes.
 * `refresh` bypasses the cached access token and asks Auth0 again.
 * Resolves `undefined` only when there is no session: the player is not signed
 * in, or Auth0 says the session cannot be renewed. Any other failure (the
 * network, a timeout, a misconfigured tenant) rejects with the original error,
 * so a caller fails with the real reason and not as if signed out.
 */
type AccessTokenGetter = (request?: {
  refresh: boolean;
}) => Promise<string | undefined>;

/** Outbound port for authentication and access tokens. */
// Implementer and callers of the auth port: `createAuth0Port` in
// `@infrastructure/auth` implements it (a fake in `@testing`), `AuthContext`
// provides it, `useAuth` reads it, and every server call and socket upgrade
// asks it for a token.
interface AuthPort {
  /** Read the current session. Does not subscribe. */
  getState: () => AuthState;
  /** Listen for session changes. The return value unsubscribes. */
  subscribe: (onStoreChange: () => void) => () => void;
  /**
   * A token for the server call or socket upgrade in hand. Resolves `undefined`
   * when there is no session, which callers treat as signed out; rejects when
   * the token could not be got for any other reason. See {@link AccessTokenGetter}.
   */
  getAccessToken: AccessTokenGetter;
  /**
   * Start the interactive login. Resolves once the browser is sent to Auth0;
   * rejects if it could not be, and then `AuthState.fault` says so too.
   */
  login: () => Promise<void>;
  /**
   * End the session. Resolves once the browser is sent back; rejects if it could
   * not be, and then `AuthState.fault` says so too.
   */
  logout: () => Promise<void>;
}

export type { AuthUser, AuthState, AccessTokenGetter, AuthPort };
