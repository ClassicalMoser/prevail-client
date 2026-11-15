import type { Permission } from '@classicalmoser/prevail-contracts';

/** The signed-in user the auth port is willing to show the UI. */
interface AuthUser {
  /**
   * The address the account shows in the header; the only identity the UI
   * reads.
   */
  email: string;
  /**
   * The account's roles.
   */
  // TODO(wrong): `createAuth0Port` always sets `[]` and nothing reads it. Settle by filling it from the token's claims where a page needs one, or by removing the member.
  roles: readonly string[];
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
}

/**
 * Ask the auth adapter for an access token that includes `permissions`.
 * `refresh` bypasses the cached access token and asks Auth0 again.
 * Resolves `undefined` when no session can produce a token.
 */
// TODO(wrong): `permissions` is a promise the adapter does not keep: `createAuth0Port` names it `_permissions` and asks Auth0 for the same token whatever is requested. Settle by passing the scopes to Auth0, or by dropping the parameter.
type AccessTokenGetter = (
  permissions: readonly Permission[],
  request?: { refresh: boolean },
) => Promise<string | undefined>;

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
   * when no session can produce one, which callers treat as signed out.
   */
  getAccessToken: AccessTokenGetter;
  /** Start the interactive login. */
  login: () => void;
  /** End the session. */
  logout: () => void;
}

export type { AuthUser, AuthState, AccessTokenGetter, AuthPort };
