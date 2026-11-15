import { createRouteResponseError } from '@ports';
import type { ErrorResponse, Response200, Response201 } from './responseTypes';

/**
 * Last HTTP-layer step before data reaches application ports.
 *
 * Resources return typed envelopes (`{ data }` or `{ message, statusCode }`) so
 * route failures stay explicit without throwing through callers. Adapters call
 * these helpers to convert envelopes into plain domain values or a single
 * {@link RouteResponseError} at the port boundary.
 */

// Tells the two outcomes apart: only an error carries a `message`.
function isErrorResponse(
  response: Response200<unknown> | Response201<unknown>,
): response is ErrorResponse {
  return 'message' in response;
}

// Boundary: the HTTP layer's value becomes a thrown `RouteResponseError`, which
// keeps the server's message and the status. Callers: the three helpers below.
function unwrapEnvelope<T>(response: Response200<T> | Response201<T>): T {
  // A refusal from the server (or a missing token) leaves the HTTP layer here
  // as a thrown error the query or mutation turns into what the player sees.
  if (isErrorResponse(response)) {
    const message = response.message;
    const statusCode = response.statusCode;
    const error = createRouteResponseError(message, statusCode);
    throw error;
  }

  // The caller gets the route's parsed data and nothing else.
  return response.data;
}

/** Unwrap a 200-envelope promise (GET, POST, PUT, PATCH, media POST). */
async function unwrapRouteResponsePromise<T>(
  responsePromise: Promise<Response200<T>>,
): Promise<T> {
  // The caller gets the data, or the call throws.
  return unwrapEnvelope(await responsePromise);
}

/** Unwrap a 201-envelope promise (created POST). */
async function unwrapCreatedRouteResponsePromise<T>(
  responsePromise: Promise<Response201<T>>,
): Promise<T> {
  // The caller gets the created data, or the call throws.
  return unwrapEnvelope(await responsePromise);
}

/** Unwrap a DELETE promise (204 success returns undefined). */
async function unwrapDeleteRouteResponsePromise(
  responsePromise: Promise<ErrorResponse | undefined>,
): Promise<void> {
  const response = await responsePromise;

  // A 204 gave `undefined`, so there is nothing to throw; anything else is a
  // refusal, thrown with the server's message and status.
  if (response !== undefined) {
    const message = response.message;
    const statusCode = response.statusCode;
    const error = createRouteResponseError(message, statusCode);
    throw error;
  }
}

export {
  unwrapRouteResponsePromise,
  unwrapCreatedRouteResponsePromise,
  unwrapDeleteRouteResponsePromise,
};
