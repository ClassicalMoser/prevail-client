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
} from './responseTypes';

/**
 * Injectable HTTP transport for prevail-contracts routes.
 *
 * Implemented by {@link createRouteFetch}. Callers depend on this interface —
 * not on `fetch` or auth — so tests can substitute fakes without network I/O.
 */
// TODO(composition): the five JSON verbs below (GET, POST, PUT, PATCH, created POST) are one call with a different verb and status; the signatures repeat the same four type parameters. Compared: PUT, PATCH and POST differ only in `method`. A single `fetchJson(verb, ...)` would settle it.
export interface RouteFetch {
  /** GET a route's JSON, parsed with its data schema. Refusals are values. */
  fetchGetResponse: <
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
  >(
    url: string,
    route: GetRoute<TParams, TQuery, TData>,
  ) => Promise<GetResponse<TData>>;
  fetchDeleteResponse: <
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
  >(
    url: string,
    route: DeleteRoute<TParams, TQuery>,
  ) => Promise<ErrorResponse | undefined>;
  fetchPostResponse: <
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    url: string,
    route: PostRoute<TParams, TQuery, TBody, TData>,
    body: TBody,
  ) => Promise<PostResponse<TData>>;
  fetchCreatedPostResponse: <
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    url: string,
    route: CreatedPostRoute<TParams, TQuery, TBody, TData>,
    body: TBody,
  ) => Promise<CreatedPostResponse<TData>>;
  fetchMediaPostResponse: <
    TContentType extends MediaContentType,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    url: string,
    route: MediaPostRoute<TParams, TQuery, TBody, TContentType>,
    body: TBody,
  ) => Promise<MediaPostResponse<MediaPayload<TContentType>>>;
  fetchPutResponse: <
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    url: string,
    route: PutRoute<TParams, TQuery, TBody, TData>,
    body: TBody,
  ) => Promise<PutResponse<TData>>;
  fetchPatchResponse: <
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    url: string,
    route: PatchRoute<TParams, TQuery, TBody, TData>,
    body: TBody,
  ) => Promise<PatchResponse<TData>>;
  /**
   * GET that returns the JSON body without the route data schema.
   * Authoring uses this so an outdated card can still be opened.
   */
  fetchUncheckedGetResponse: (
    url: string,
    auth: RouteAuth,
  ) => Promise<GetResponse<unknown>>;
}
