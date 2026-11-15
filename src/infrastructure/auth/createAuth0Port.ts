import type { Permission } from '@classicalmoser/prevail-contracts';
import type { AuthPort, AuthState, AuthUser } from '@ports';
import { createAuth0Client } from '@auth0/auth0-spa-js';
import type {
  Auth0Client,
  GetTokenSilentlyOptions,
  User,
} from '@auth0/auth0-spa-js';
import { auth0Config } from './auth0Config';
import { isTerminalAuthError } from './authSessionError';

// The part of an Auth0 user the app shows: the email.
// TODO(wrong): `roles` is always `[]`, though `AuthUser.roles` is part of the port. Nothing here reads a role claim, so a role-based screen would see none. What would settle it: read the roles claim from the ID token, or drop `roles` from `AuthUser` if no one uses it.
function readAuthUser(user: User | undefined): AuthUser | undefined {
  // A user with no email is shown as no user at all.
  if (!user?.email) {
    return undefined;
  }

  // The caller gets the plain user the port is willing to show.
  return {
    email: user.email,
    roles: [],
  };
}

// Whether this page load is Auth0 sending the browser back after sign-in: the
// URL carries `code` and `state`.
function isAuthRedirect(): boolean {
  const params = new URLSearchParams(globalThis.location.search);
  return params.has('code') && params.has('state');
}

/**
 * `AuthPort` over Auth0. It hides the Auth0 SPA client: the redirect
 * round-trip, the token cache in `localStorage` and the refresh tokens. Built
 * once at composition. It throws when the domain or client id is missing, and
 * resolves once the redirect callback is finished and the signed-in state is
 * known. Callers: composition; `useAuth` reads the state it keeps.
 */
export async function createAuth0Port(): Promise<AuthPort> {
  const { audience, clientId, domain, scope, redirectUri } = auth0Config;

  // Without a tenant there is no sign-in to offer; the app refuses to start.
  if (!domain || !clientId) {
    throw new Error(
      'Auth0 configuration missing. Set VITE_AUTH0_DOMAIN and VITE_AUTH0_CLIENT_ID.',
    );
  }

  const client: Auth0Client = await createAuth0Client({
    domain,
    clientId,
    authorizationParams: {
      redirect_uri: redirectUri,
      audience: audience || undefined,
      scope,
    },
    cacheLocation: 'localstorage',
    // Renewal uses a refresh token. The iframe fallback needs third-party
    // cookies and fails often enough to send API calls with no bearer token.
    useRefreshTokens: true,
    useRefreshTokensFallback: true,
  });

  // Back from Auth0's login page: finish the exchange, then drop `code` and
  // `state` from the address bar and return the person to the page they left.
  if (isAuthRedirect()) {
    const result = await client.handleRedirectCallback();
    const targetUrl =
      typeof result.appState?.targetUrl === 'string'
        ? result.appState.targetUrl
        : globalThis.location.pathname;

    globalThis.history.replaceState({}, document.title, targetUrl);
  }

  // The session as the port reports it. Only `setState` replaces it, so every
  // change reaches the listeners.
  let state: AuthState = {
    isAuthenticated: false,
    isLoading: true,
    authUser: undefined,
  };

  const listeners = new Set<() => void>();

  // Replace the session and tell `useAuth` to read it again.
  function setState(nextState: AuthState): void {
    state = nextState;
    listeners.forEach((listener) => listener());
  }

  async function refreshAuthState(): Promise<void> {
    // Until the check finishes, the page is told it is still loading rather
    // than signed out.
    setState({ ...state, isLoading: true });

    try {
      const isAuthenticated = await client.isAuthenticated();
      const user = isAuthenticated ? await client.getUser() : undefined;

      setState({
        isAuthenticated,
        isLoading: false,
        authUser: readAuthUser(user),
      });
    } catch (error) {
      // TODO(wrong): an `isAuthenticated` or `getUser` fault (a network failure, say) becomes "signed out" and a `console.error`, which DESIGN says is a log, not a handling. The player is shown a login prompt for a fault that was not a sign-out. What would settle it: carry the fault in `AuthState` so the page can say what happened, or rethrow.
      console.error(error);
      setState({
        isAuthenticated: false,
        isLoading: false,
        authUser: undefined,
      });
    }
  }

  // The first answer is known before the port is handed out, so the page
  // never paints a signed-out frame for a signed-in person.
  await refreshAuthState();

  // The renewal in flight, if any, so parallel calls share one.
  let cachedTokenRequest: Promise<string | undefined> | undefined = undefined;

  async function requestToken(
    cacheMode: GetTokenSilentlyOptions['cacheMode'],
  ): Promise<string | undefined> {
    try {
      const token = await client.getTokenSilently({ cacheMode });

      // The caller gets a bearer token for the server.
      return token;
    } catch (error) {
      // TODO(wrong): the fault is logged and then becomes `undefined`, which `AccessTokenGetter` documents as "no session". A non-terminal fault (the network) resolves the same way, so the HTTP layer reports a 401 for a network failure. What would settle it: throw the non-terminal fault, or widen the port's answer.
      console.error(error);
      // A cached read can fail while the session is still alive. Force one renewal.
      if (cacheMode !== 'off') {
        const refreshed = await requestToken('off');

        // The caller gets the renewed token, or what the second try gave.
        return refreshed;
      }

      // A dead session (not a network fault) turns the app to signed out.
      if (isTerminalAuthError(error)) {
        setState({
          isAuthenticated: false,
          isLoading: false,
          authUser: undefined,
        });
      }

      // The caller gets "no token"; see the TODO(wrong) above.
      return undefined;
    }
  }

  async function shareCachedToken(): Promise<string | undefined> {
    try {
      const token = await requestToken('on');

      // Every call that joined this renewal gets the same token.
      return token;
    } finally {
      // The next call after this one starts a fresh renewal.
      cachedTokenRequest = undefined;
    }
  }

  return {
    // The current session, for `useAuth` to read.
    getState(): AuthState {
      return state;
    },

    // `useAuth` listens here; the returned function stops it.
    subscribe(onStoreChange: () => void): () => void {
      listeners.add(onStoreChange);

      // The caller gets the way to unsubscribe.
      return () => listeners.delete(onStoreChange);
    },

    // TODO(wrong): `_permissions` is ignored, so a token is not asked for with the scopes the caller names. What would settle it: pass them to Auth0 as the scope of the request, or drop the parameter from the port.
    async getAccessToken(
      _permissions: readonly Permission[],
      request?: { refresh: boolean },
    ): Promise<string | undefined> {
      // A 401 retry must not join the cached read that just failed the server.
      if (request?.refresh === true) {
        const refreshed = await requestToken('off');

        // The caller gets a token that skipped the cache.
        return refreshed;
      }
      // Assign before awaiting so parallel queries share one renewal.
      if (cachedTokenRequest === undefined) {
        cachedTokenRequest = shareCachedToken();
      }

      // The caller gets the shared renewal's token, or `undefined` for no
      // session.
      return cachedTokenRequest;
    },

    // Sends the browser to Auth0; the person returns to this page.
    // TODO(wrong): the promise from `loginWithRedirect` is dropped, so a failure to start the redirect is an unhandled rejection the player never sees. What would settle it: `login` returns the promise, or the fault becomes state.
    login(): void {
      client.loginWithRedirect({
        appState: { targetUrl: globalThis.location.pathname },
      });
    },

    // Ends the session at Auth0 and returns the browser to the app's root.
    // TODO(wrong): the promise from `logout` is dropped, as `login` drops its own.
    logout(): void {
      client.logout({
        logoutParams: { returnTo: globalThis.location.origin },
      });
    },
  };
}
