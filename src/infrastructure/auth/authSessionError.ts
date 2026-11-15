// The Auth0 error codes that mean no token can be minted for this browser
// session until the person signs in again.
const terminalAuthErrorCodes = [
  'login_required',
  'consent_required',
  'invalid_grant',
  'missing_refresh_token',
] as const;

/**
 * Auth0 SPA errors carry a string `error` code.
 * Anything else (network, timeout) is not a dead session.
 */
function authErrorCode(error: unknown): string | undefined {
  // An error that is not an object with an `error` field is not an Auth0
  // error: a network failure, say. It carries no code.
  if (typeof error !== 'object' || error === null || !('error' in error)) {
    return undefined;
  }
  const code = error.error;
  if (typeof code !== 'string') {
    return undefined;
  }

  // The caller gets Auth0's own code, such as `login_required`.
  return code;
}

/**
 * True when Auth0 cannot mint a token for this browser session.
 * A network failure is not terminal: the user is still logged in.
 */
// Caller: `createAuth0Port`, after a token request has failed twice, to decide
// whether to turn the session to signed out or leave it.
function isTerminalAuthError(error: unknown): boolean {
  // No code means a fault that is not Auth0's verdict on the session, so the
  // person stays signed in.
  const code = authErrorCode(error);
  if (code === undefined) {
    return false;
  }

  // TODO(composition): the `as readonly string[]` widens the literal tuple so `includes` accepts a `string`. A parse would replace it: a `Set<string>` of the codes, or a type guard that narrows the code.
  const terminal = (terminalAuthErrorCodes as readonly string[]).includes(code);

  // The caller gets whether the session is dead rather than merely offline.
  return terminal;
}

export { isTerminalAuthError };
