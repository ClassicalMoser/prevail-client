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

function parseErrorMessage(json: unknown): string {
  if (hasStringMessage(json)) {
    return json.message;
  }

  throw new Error('Invalid error response body');
}

function isMediaPayload(
  result: MediaPayload<MediaContentType> | ErrorResponse,
): result is MediaPayload<MediaContentType> {
  return typeof result === 'string' || result instanceof Uint8Array;
}

async function decodeMediaBody<TContentType extends MediaContentType>(
  response: Response,
  contentType: TContentType,
): Promise<MediaPayload<TContentType>> {
  switch (contentType) {
    case 'image/svg+xml': {
      return (await response.text()) as MediaPayload<TContentType>;
    }
    case 'application/pdf':
    case 'image/png': {
      const buffer = await response.arrayBuffer();
      return new Uint8Array(buffer) as MediaPayload<TContentType>;
    }
    default: {
      const exhaustiveCheck: never = contentType;
      throw new Error(`Unsupported media content type: ${exhaustiveCheck}`);
    }
  }
}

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

  return payload;
}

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
    const parseResult = route.validators.data.safeParse(json);
    if (!parseResult.success) {
      logSchemaParseFailure(route.path, route.validators.data, json);
      throw parseResult.error;
    }

    return { data: parseResult.data, statusCode: 200 };
  }

  // Non-2xx responses share a message envelope across route types.
  const json: unknown = await response.json();
  return { message: parseErrorMessage(json), statusCode: response.status };
}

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
    const parseResult = route.validators.data.safeParse(json);
    if (!parseResult.success) {
      logSchemaParseFailure(route.path, route.validators.data, json);
      throw parseResult.error;
    }

    return { data: parseResult.data, statusCode: 201 };
  }

  const json: unknown = await response.json();
  return { message: parseErrorMessage(json), statusCode: response.status };
}

/**
 * HTTP client for prevail-contracts routes.
 *
 * Lowest layer in the server stack: performs `fetch`, injects auth from
 * {@link AccessTokenGetter}, validates bodies with route zod schemas, and
 * returns typed success/error envelopes (see {@link responseTypes}).
 */
function createRouteFetch(getAccessToken: AccessTokenGetter): RouteFetch {
  async function sendAuthorized(
    url: string,
    auth: RouteAuth,
    init: RequestInit,
    refresh: boolean,
  ): Promise<Response> {
    const requestInit: RequestInit = { ...init };
    const headers = new Headers(init.headers);

    if (auth.authRequired) {
      const accessToken = await getAccessToken(auth.permissionsRequired, {
        refresh,
      });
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
    return response;
  }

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
      return retried;
    }
    return response;
  }

  async function fetchGetResponse<
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
  >(
    url: string,
    route: GetRoute<TParams, TQuery, TData>,
  ): Promise<GetResponse<TData>> {
    const response = await sendRouteRequest(url, route.auth, { method: 'GET' });
    return parseRouteEnvelope200(response, route);
  }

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
      return undefined;
    }

    const json: unknown = await response.json();
    return { message: parseErrorMessage(json), statusCode: response.status };
  }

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

    return parseRouteEnvelope200(response, route);
  }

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

    return parseRouteEnvelope201(response, route);
  }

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
        return result;
      }

      return { data: result, statusCode: 200 };
    }

    const json: unknown = await response.json();
    return { message: parseErrorMessage(json), statusCode: response.status };
  }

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

    return parseRouteEnvelope200(response, route);
  }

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

    return parseRouteEnvelope200(response, route);
  }

  async function fetchUncheckedGetResponse(
    url: string,
    auth: RouteAuth,
  ): Promise<GetResponse<unknown>> {
    const response = await sendRouteRequest(url, auth, { method: 'GET' });
    if (response.ok) {
      const json: unknown = await response.json();
      return { data: json, statusCode: 200 };
    }

    const json: unknown = await response.json();
    return { message: parseErrorMessage(json), statusCode: response.status };
  }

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
