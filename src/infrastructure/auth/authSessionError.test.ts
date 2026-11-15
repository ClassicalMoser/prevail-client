import { isTerminalAuthError } from './authSessionError';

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
});
