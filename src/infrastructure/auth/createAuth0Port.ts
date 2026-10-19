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

function readAuthUser(user: User | undefined): AuthUser | undefined {
  if (!user?.email) {
    return undefined;
  }

  return {
    email: user.email,
    roles: [],
  };
}

function isAuthRedirect(): boolean {
  const params = new URLSearchParams(globalThis.location.search);
  return params.has('code') && params.has('state');
}

export async function createAuth0Port(): Promise<AuthPort> {
  const { audience, clientId, domain, scope, redirectUri } = auth0Config;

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

  if (isAuthRedirect()) {
    const result = await client.handleRedirectCallback();
    const targetUrl =
      typeof result.appState?.targetUrl === 'string'
        ? result.appState.targetUrl
        : globalThis.location.pathname;

    globalThis.history.replaceState({}, document.title, targetUrl);
  }

  let state: AuthState = {
    isAuthenticated: false,
    isLoading: true,
    authUser: undefined,
  };

  const listeners = new Set<() => void>();

  function setState(nextState: AuthState): void {
    state = nextState;
    listeners.forEach((listener) => listener());
  }

  async function refreshAuthState(): Promise<void> {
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
      console.error(error);
      setState({
        isAuthenticated: false,
        isLoading: false,
        authUser: undefined,
      });
    }
  }

  await refreshAuthState();

  let cachedTokenRequest: Promise<string | undefined> | undefined = undefined;

  async function requestToken(
    cacheMode: GetTokenSilentlyOptions['cacheMode'],
  ): Promise<string | undefined> {
    try {
      const token = await client.getTokenSilently({ cacheMode });
      return token;
    } catch (error) {
      console.error(error);
      // A cached read can fail while the session is still alive. Force one renewal.
      if (cacheMode !== 'off') {
        const refreshed = await requestToken('off');
        return refreshed;
      }
      if (isTerminalAuthError(error)) {
        setState({
          isAuthenticated: false,
          isLoading: false,
          authUser: undefined,
        });
      }
      return undefined;
    }
  }

  async function shareCachedToken(): Promise<string | undefined> {
    try {
      const token = await requestToken('on');
      return token;
    } finally {
      cachedTokenRequest = undefined;
    }
  }

  return {
    getState(): AuthState {
      return state;
    },

    subscribe(onStoreChange: () => void): () => void {
      listeners.add(onStoreChange);
      return () => listeners.delete(onStoreChange);
    },

    async getAccessToken(
      _permissions: readonly Permission[],
      request?: { refresh: boolean },
    ): Promise<string | undefined> {
      // A 401 retry must not join the cached read that just failed the server.
      if (request?.refresh === true) {
        const refreshed = await requestToken('off');
        return refreshed;
      }
      // Assign before awaiting so parallel queries share one renewal.
      if (cachedTokenRequest === undefined) {
        cachedTokenRequest = shareCachedToken();
      }
      return cachedTokenRequest;
    },

    login(): void {
      client.loginWithRedirect({
        appState: { targetUrl: globalThis.location.pathname },
      });
    },

    logout(): void {
      client.logout({
        logoutParams: { returnTo: globalThis.location.origin },
      });
    },
  };
}
