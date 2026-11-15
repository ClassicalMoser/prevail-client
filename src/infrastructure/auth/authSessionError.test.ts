import { authFaultMessage, isTerminalAuthError } from './authSessionError';

describe('isTerminalAuthError function', () => {
  it('treats login_required as a dead session', () => {
    expect.hasAssertions();
    const error = { error: 'login_required' };
    const terminal = isTerminalAuthError(error);

    expect(terminal).toBe(true);
  }, 1000);

  it('treats a rotated refresh token rejection as a dead session', () => {
    expect.hasAssertions();
    const error = { error: 'invalid_grant' };
    const terminal = isTerminalAuthError(error);

    expect(terminal).toBe(true);
  }, 1000);

  it('keeps a network failure from looking logged out', () => {
    expect.hasAssertions();
    const error = new TypeError('Failed to fetch');
    const terminal = isTerminalAuthError(error);

    expect(terminal).toBe(false);
  }, 1000);

  it('treats a missing refresh token as a dead session', () => {
    expect.hasAssertions();
    const error = { error: 'missing_refresh_token' };
    const terminal = isTerminalAuthError(error);

    expect(terminal).toBe(true);
  }, 1000);

  it('keeps an Auth0 timeout from looking logged out', () => {
    expect.hasAssertions();
    // Auth0 names a timed-out renewal with a code of its own; the session is
    // not known to be dead, so the request must fail with the timeout.
    const error = { error: 'timeout' };
    const terminal = isTerminalAuthError(error);

    expect(terminal).toBe(false);
  }, 1000);
});

describe('authFaultMessage function', () => {
  it('says what a network failure said', () => {
    expect.hasAssertions();
    const message = authFaultMessage(new TypeError('Failed to fetch'));

    expect(message).toBe('Failed to fetch');
  }, 1000);

  it('says what Auth0 said when it names its fault in a description', () => {
    expect.hasAssertions();
    const error = { error: 'timeout', error_description: 'Timeout' };
    const message = authFaultMessage(error);

    expect(message).toBe('Timeout');
  }, 1000);

  it('says the fault was unknown when nothing in it can be read', () => {
    expect.hasAssertions();
    const message = authFaultMessage(undefined);

    expect(message).toBe('The sign-in check failed for an unknown reason.');
  }, 1000);
});
