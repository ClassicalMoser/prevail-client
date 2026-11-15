import {
  createRouteResponseError,
  isRouteResponseError,
} from './RouteResponseError';

describe('createRouteResponseError and isRouteResponseError functions', () => {
  it('carries the HTTP status on the error', () => {
    expect.hasAssertions();
    const error = createRouteResponseError('missing', 404);

    expect(error.message).toBe('missing');
    expect(error.name).toBe('RouteResponseError');
    expect(error.statusCode).toBe(404);
    expect(isRouteResponseError(error)).toBe(true);
  }, 1000);

  it('rejects a plain Error', () => {
    expect.hasAssertions();
    const error = new Error('missing');

    expect(isRouteResponseError(error)).toBe(false);
  }, 1000);
});
