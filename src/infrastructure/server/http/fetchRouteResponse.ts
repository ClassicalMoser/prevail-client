import { createRouteResponseError } from '@ports';
import type { AccessTokenGetter } from '@ports';
import type {
  CreatedPostRoute,
  DeleteRoute,
  GetRoute,
  MediaContentType,
  MediaPayload,
  MediaPostRoute,
  PatchRoute,
  PostRoute,
  PutRoute,
  RouteAuth,
} from '@classicalmoser/prevail-contracts';
import type {
  CreatedPostResponse,
  ErrorResponse,
  GetResponse,
  MediaPostResponse,
  PatchResponse,
  PostResponse,
  PutResponse,
  SuccessResponse200,
  SuccessResponse201,
} from './responseTypes';
import type { RouteFetch } from './routeFetch';
import { logSchemaParseFailure } from './logSchemaParseFailure';

/** True when the server returned a contract-shaped error body. */
function hasStringMessage(json: unknown): json is { message: string } {
  return (
    typeof json === 'object' &&
    json !== null &&
    'message' in json &&
    typeof json.message === 'string'
  );
}

// Boundary: reads the `message` of a non-2xx body, as prevail-contracts error
// bodies carry it, so the player is shown the server's own words.
// TODO(wrong): an error body with no string `message` throws a plain `Error`, not a `RouteResponseError`, so the player loses the status and a caller that catches `RouteResponseError` misses it. A body that is not JSON throws earlier from `response.json()`. What would settle it: answer an `ErrorResponse` with the status and a fixed message, as `parseMediaPayload` does.
function parseErrorMessage(json: unknown): string {
  if (hasStringMessage(json)) {
    // The caller gets the server's message.
    return json.message;
  }

  throw new Error('Invalid error response body');
}

// Tells a file body from the error `parseMediaPayload` returns for a bad one.
function isMediaPayload(
  result: MediaPayload<MediaContentType> | ErrorResponse,
): result is MediaPayload<MediaContentType> {
  return typeof result === 'string' || result instanceof Uint8Array;
}

// Reads a response as the type the route declared: text for SVG, bytes for PDF
// and PNG. `parseMediaPayload` is the only caller.
async function decodeMediaBody<TContentType extends MediaContentType>(
  response: Response,
  contentType: TContentType,
): Promise<MediaPayload<TContentType>> {
  switch (contentType) {
    case 'image/svg+xml': {
      // TODO(composition): this `as` asserts that, in this branch, the generic `MediaPayload<TContentType>` is `string`. TypeScript cannot narrow a generic by a `switch`, so a parse would not replace it; overloads or a lookup typed per content type would.
      return (await response.text()) as MediaPayload<TContentType>;
    }
    case 'application/pdf':
    case 'image/png': {
      const buffer = await response.arrayBuffer();

      // TODO(composition): the same assertion, here that the payload is `Uint8Array`; see above.
      return new Uint8Array(buffer) as MediaPayload<TContentType>;
    }
    default: {
      const exhaustiveCheck: never = contentType;
      throw new Error(`Unsupported media content type: ${exhaustiveCheck}`);
    }
  }
}

// Boundary for a route that returns a file (a card image or PDF). A wrong
// content type or an empty body becomes an `ErrorResponse`, not a throw, with a
// fixed message and the response's status. Caller: `fetchMediaPostResponse`.
async function parseMediaPayload<TContentType extends MediaContentType>(
  response: Response,
  contentType: TContentType,
): Promise<MediaPayload<TContentType> | ErrorResponse> {
  const responseContentType = response.headers.get('content-type');

  // Reject mismatched media types before reading the body.
  if (!responseContentType?.startsWith(contentType)) {
    return {
      message: 'Unexpected response content type',
      statusCode: response.status,
    };
  }

  const payload = await decodeMediaBody(response, contentType);

  if (
    (typeof payload === 'string' && payload.length === 0) ||
    (payload instanceof Uint8Array && payload.length === 0)
  ) {
    return {
      message: 'Empty media response',
      statusCode: response.status,
    };
  }

  // The caller gets the file as text or bytes, as the route declared.
  return payload;
}

// TODO(composition): `parseRouteEnvelope200` and `parseRouteEnvelope201` repeat each other. Compared: the same read, the same `safeParse` against `route.validators.data`, the same `logSchemaParseFailure` and throw, the same error branch; they differ only in the `statusCode` literal and the route type. One function taking the status would settle it. Boundary for GET, POST, PUT and PATCH: a 2xx body is parsed against the route's data schema in prevail-contracts; a non-2xx body becomes an `ErrorResponse` carrying the server's message.
async function parseRouteEnvelope200<
  TData,
  TParams extends Record<string, unknown>,
  TQuery extends Record<string, unknown>,
>(
  response: Response,
  route:
    | GetRoute<TParams, TQuery, TData>
    | PostRoute<TParams, TQuery, unknown, TData>
    | PutRoute<TParams, TQuery, unknown, TData>
    | PatchRoute<TParams, TQuery, unknown, TData>,
): Promise<SuccessResponse200<TData> | ErrorResponse> {
  if (response.ok) {
    const json: unknown = await response.json();

    // A body the contract's schema refuses is a fault in the server or the
    // contract, not an ordinary answer: it is logged, then the Zod error is
    // thrown with its message intact.
    const parseResult = route.validators.data.safeParse(json);
    if (!parseResult.success) {
      logSchemaParseFailure(route.path, route.validators.data, json);
      throw parseResult.error;
    }

    // The caller gets the parsed data with the 200 it came with.
    return { data: parseResult.data, statusCode: 200 };
  }

  // Non-2xx responses share a message envelope across route types.
  const json: unknown = await response.json();

  // The caller gets the server's message with the failing status.
  return { message: parseErrorMessage(json), statusCode: response.status };
}

// Boundary for the POST that answers 201 Created; see `parseRouteEnvelope200`,
// of which it is a copy.
async function parseRouteEnvelope201<
  TData,
  TParams extends Record<string, unknown>,
  TQuery extends Record<string, unknown>,
>(
  response: Response,
  route: CreatedPostRoute<TParams, TQuery, unknown, TData>,
): Promise<SuccessResponse201<TData> | ErrorResponse> {
  if (response.ok) {
    const json: unknown = await response.json();

    // A body the contract's schema refuses is logged and thrown, as above.
    const parseResult = route.validators.data.safeParse(json);
    if (!parseResult.success) {
      logSchemaParseFailure(route.path, route.validators.data, json);
      throw parseResult.error;
    }

    // The caller gets the parsed data with the 201 it came with.
    return { data: parseResult.data, statusCode: 201 };
  }

  const json: unknown = await response.json();

  // The caller gets the server's message with the failing status.
  return { message: parseErrorMessage(json), statusCode: response.status };
}

/**
 * HTTP client for prevail-contracts routes.
 *
 * Lowest layer in the server stack: performs `fetch`, injects auth from
 * {@link AccessTokenGetter}, validates bodies with route zod schemas, and
 * returns typed success/error envelopes (see {@link responseTypes}).
 */
// Implements `RouteFetch`. It hides `fetch`, the bearer header and the 401
// retry. This is the only `fetch` in the client's HTTP layer. Built once by
// `createServerPorts` with the auth port's token getter.
function createRouteFetch(getAccessToken: AccessTokenGetter): RouteFetch {
  // One attempt at a call: attaches the bearer token when the route needs one.
  // A transport failure from `fetch` (the network is down) is not caught here;
  // it propagates as the thrown `TypeError` to the query that asked.
  async function sendAuthorized(
    url: string,
    auth: RouteAuth,
    init: RequestInit,
    refresh: boolean,
  ): Promise<Response> {
    // The caller's init is copied so adding the header never changes it.
    const requestInit: RequestInit = { ...init };
    const headers = new Headers(init.headers);

    // A route that needs a session asks the auth port for a token; the server
    // checks what it may do. If the port rejects (the network, a timeout) the
    // rejection propagates as the request's own error, as `fetch`'s does.
    if (auth.authRequired) {
      const accessToken = await getAccessToken({ refresh });
      // A missing token must not reach the server. That response is "Unauthorized"
      // while the nav still shows the cached login.
      if (accessToken === undefined || accessToken === '') {
        throw createRouteResponseError(
          'Could not refresh the session. Try again.',
          401,
        );
      }
      headers.set('Authorization', `Bearer ${accessToken}`);
    }

    requestInit.headers = headers;
    const response = await fetch(url, requestInit);

    // The caller gets the raw response, whatever its status.
    return response;
  }

  // A call plus its one retry: a 401 may only mean the cached token expired.
  async function sendRouteRequest(
    url: string,
    auth: RouteAuth,
    init: RequestInit,
  ): Promise<Response> {
    const response = await sendAuthorized(url, auth, init, false);
    // The cached access token can be rejected while the session is still valid.
    if (auth.authRequired && response.status === 401) {
      await response.body?.cancel();
      const retried = await sendAuthorized(url, auth, init, true);

      // The caller gets the answer to the call with a freshly renewed token.
      return retried;
    }

    // The caller gets the first answer: ok, or a failure that is not a 401.
    return response;
  }

  // GET a route's JSON and parse it with the route's schema.
  async function fetchGetResponse<
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
  >(
    url: string,
    route: GetRoute<TParams, TQuery, TData>,
  ): Promise<GetResponse<TData>> {
    const response = await sendRouteRequest(url, route.auth, { method: 'GET' });

    // The caller gets the parsed data or the server's refusal.
    return parseRouteEnvelope200(response, route);
  }

  // DELETE a route's resource; the only success is an empty 204.
  async function fetchDeleteResponse<
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
  >(
    url: string,
    route: DeleteRoute<TParams, TQuery>,
  ): Promise<ErrorResponse | undefined> {
    const response = await sendRouteRequest(url, route.auth, {
      method: 'DELETE',
    });

    // DELETE success is signaled by an empty 204 body.
    if (response.status === 204) {
      // The caller gets "no error": the resource is gone.
      return undefined;
    }

    const json: unknown = await response.json();

    // The caller gets the server's message with the failing status.
    return { message: parseErrorMessage(json), statusCode: response.status };
  }

  // POST a JSON body to a route that answers 200. This and the PUT and PATCH
  // functions below are the same call with a different verb.
  async function fetchPostResponse<
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    url: string,
    route: PostRoute<TParams, TQuery, TBody, TData>,
    body: TBody,
  ): Promise<PostResponse<TData>> {
    const response = await sendRouteRequest(url, route.auth, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    // The caller gets the parsed data or the server's refusal.
    return parseRouteEnvelope200(response, route);
  }

  // POST to a route that answers 201 Created.
  async function fetchCreatedPostResponse<
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    url: string,
    route: CreatedPostRoute<TParams, TQuery, TBody, TData>,
    body: TBody,
  ): Promise<CreatedPostResponse<TData>> {
    const response = await sendRouteRequest(url, route.auth, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    // The caller gets the created record's parsed data or the server's refusal.
    return parseRouteEnvelope201(response, route);
  }

  // POST that returns a file, such as a card image, rather than JSON.
  async function fetchMediaPostResponse<
    TContentType extends MediaContentType,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    url: string,
    route: MediaPostRoute<TParams, TQuery, TBody, TContentType>,
    body: TBody,
  ): Promise<MediaPostResponse<MediaPayload<TContentType>>> {
    const response = await sendRouteRequest(url, route.auth, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (response.ok) {
      const result = await parseMediaPayload(
        response,
        route.successContentType,
      );

      // ParseMediaPayload returns ErrorResponse when content type or body is invalid.
      if (!isMediaPayload(result)) {
        // The caller gets the wrong-type or empty-body refusal.
        return result;
      }

      // The caller gets the file.
      return { data: result, statusCode: 200 };
    }

    const json: unknown = await response.json();

    // The caller gets the server's message with the failing status.
    return { message: parseErrorMessage(json), statusCode: response.status };
  }

  // PUT a JSON body; the same as POST but for the verb.
  async function fetchPutResponse<
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    url: string,
    route: PutRoute<TParams, TQuery, TBody, TData>,
    body: TBody,
  ): Promise<PutResponse<TData>> {
    const response = await sendRouteRequest(url, route.auth, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    // The caller gets the parsed data or the server's refusal.
    return parseRouteEnvelope200(response, route);
  }

  // PATCH a JSON body; the same as POST but for the verb.
  async function fetchPatchResponse<
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    url: string,
    route: PatchRoute<TParams, TQuery, TBody, TData>,
    body: TBody,
  ): Promise<PatchResponse<TData>> {
    const response = await sendRouteRequest(url, route.auth, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    // The caller gets the parsed data or the server's refusal.
    return parseRouteEnvelope200(response, route);
  }

  // GET whose body is not parsed. The author's card editor uses it so a card
  // saved under an older schema can still be opened, then repaired by
  // `recoverCommandCardDraft` or `recoverUnitCardDraft`.
  async function fetchUncheckedGetResponse(
    url: string,
    auth: RouteAuth,
  ): Promise<GetResponse<unknown>> {
    const response = await sendRouteRequest(url, auth, { method: 'GET' });
    if (response.ok) {
      const json: unknown = await response.json();

      // The caller gets the body as the server sent it, untyped.
      return { data: json, statusCode: 200 };
    }

    const json: unknown = await response.json();

    // The caller gets the server's message with the failing status.
    return { message: parseErrorMessage(json), statusCode: response.status };
  }

  // The eight calls the `RouteFetch` port declares.
  return {
    fetchGetResponse,
    fetchDeleteResponse,
    fetchPostResponse,
    fetchCreatedPostResponse,
    fetchMediaPostResponse,
    fetchPutResponse,
    fetchPatchResponse,
    fetchUncheckedGetResponse,
  };
}

export { type RouteFetch, createRouteFetch };
