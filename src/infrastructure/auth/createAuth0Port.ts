import type { AuthPort, AuthState, AuthUser } from '@ports';
import { createAuth0Client } from '@auth0/auth0-spa-js';
import type {
  Auth0Client,
  GetTokenSilentlyOptions,
  User,
} from '@auth0/auth0-spa-js';
import { auth0Config } from './auth0Config';
import { authFaultMessage, isTerminalAuthError } from './authSessionError';

// The part of an Auth0 user the app shows: the email.
function readAuthUser(user: User | undefined): AuthUser | undefined {
  // A user with no email is shown as no user at all.
  if (!user?.email) {
    return undefined;
  }

  // The caller gets the plain user the port is willing to show.
  return {
    email: user.email,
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
      // The app stays usable as signed out, and the state says why, so the
      // signed-out view is not mistaken for a sign-out.
      setState({
        isAuthenticated: false,
        isLoading: false,
        authUser: undefined,
        fault: authFaultMessage(error),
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
      // A cached read can fail while the session is still alive. Force one renewal.
      if (cacheMode !== 'off') {
        const refreshed = await requestToken('off');

        // The caller gets the renewed token, or what the second try gave.
        return refreshed;
      }

      // Any other fault (the network, a timeout, a misconfigured tenant) is not
      // a verdict on the session. It goes to the caller as it came, so the
      // request fails with its real reason and the player stays signed in.
      if (!isTerminalAuthError(error)) {
        throw error;
      }

      // A dead session turns the app to signed out.
      setState({
        isAuthenticated: false,
        isLoading: false,
        authUser: undefined,
      });

      // The caller gets "no token": there is no session to mint one from.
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

    async getAccessToken(request?: {
      refresh: boolean;
    }): Promise<string | undefined> {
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

      // The caller gets the shared renewal's token, `undefined` for no
      // session, or the renewal's fault as a rejection.
      return cachedTokenRequest;
    },

    // Sends the browser to Auth0; the person returns to this page. A failure to
    // start the redirect is put in the state, where a page can say it, and
    // rejects, so the caller that clicked knows too.
    async login(): Promise<void> {
      try {
        await client.loginWithRedirect({
          appState: { targetUrl: globalThis.location.pathname },
        });
      } catch (error) {
        setState({ ...state, fault: authFaultMessage(error) });
        throw error;
      }
    },

    // Ends the session at Auth0 and returns the browser to the app's root. A
    // failure is reported as `login`'s is.
    async logout(): Promise<void> {
      try {
        await client.logout({
          logoutParams: { returnTo: globalThis.location.origin },
        });
      } catch (error) {
        setState({ ...state, fault: authFaultMessage(error) });
        throw error;
      }
    },
  };
}
