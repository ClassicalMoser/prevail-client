// The Auth0 tenant and application this build signs in against, read from
// the Vite environment at build time. Only `createAuth0Port` reads it. A
// missing domain or client id is not defaulted away: `createAuth0Port` throws
// when it finds them empty.
export const auth0Config = {
  domain: import.meta.env.VITE_AUTH0_DOMAIN ?? '',
  clientId: import.meta.env.VITE_AUTH0_CLIENT_ID ?? '',
  audience: import.meta.env.VITE_AUTH0_AUDIENCE ?? '',
  // Auth0 sends the browser back here after sign-in; the current origin when
  // none is configured.
  redirectUri:
    import.meta.env.VITE_AUTH0_REDIRECT_URI ?? globalThis.location.origin,
  // `offline_access` is what lets Auth0 hand out a refresh token, which
  // `createAuth0Port` relies on to renew without an iframe.
  scope: 'openid profile email offline_access',
} as const;
