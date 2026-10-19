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
  if (typeof error !== 'object' || error === null || !('error' in error)) {
    return undefined;
  }
  const code = error.error;
  if (typeof code !== 'string') {
    return undefined;
  }
  return code;
}

/**
 * True when Auth0 cannot mint a token for this browser session.
 * A network failure is not terminal: the user is still logged in.
 */
function isTerminalAuthError(error: unknown): boolean {
  const code = authErrorCode(error);
  if (code === undefined) {
    return false;
  }
  const terminal = (terminalAuthErrorCodes as readonly string[]).includes(code);
  return terminal;
}

export { isTerminalAuthError };
