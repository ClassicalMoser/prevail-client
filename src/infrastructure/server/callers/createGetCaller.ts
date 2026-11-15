import type { GetRoute, RouteAuth } from '@classicalmoser/prevail-contracts';
import { buildRequestUrl } from '../http';
import type { GetResponse, RouteCallArgs } from '../http';
import type { CallerDependencies } from './callerDependencies';

// The shape of a GET call: a contract route and its params and query. The
// answer is parsed data or an `ErrorResponse`.
type CallGet = <
  TData,
  TParams extends Record<string, unknown>,
  TQuery extends Record<string, unknown>,
>(
  route: GetRoute<TParams, TQuery, TData>,
  args: RouteCallArgs<TParams, TQuery>,
) => Promise<GetResponse<TData>>;

/** GET caller: URL assembly only; transport lives in {@link RouteFetch}. */
function createGetCaller({
  serverUrl,
  routeFetch,
}: CallerDependencies): CallGet {
  return async function callGet<
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
  >(
    route: GetRoute<TParams, TQuery, TData>,
    args: RouteCallArgs<TParams, TQuery>,
  ): Promise<GetResponse<TData>> {
    // The route's path takes the caller's params and query, so the resource
    // names a contract and its values, never a URL.
    const url = buildRequestUrl(serverUrl, {
      path: route.path,
      params: args.params,
      query: args.query,
    });

    // The caller gets the route's parsed data or the server's refusal.
    return routeFetch.fetchGetResponse(url, route);
  };
}

// The shape of an unparsed GET. Takes a bare path and auth rather than a
// typed route, because nothing is parsed against it.
type CallUncheckedGet = (
  route: { path: string; auth: RouteAuth },
  args: RouteCallArgs<Record<string, unknown>, Record<string, unknown>>,
) => Promise<GetResponse<unknown>>;

/**
 * GET that skips the route data schema.
 * The stored card body is recovered in application before it is edited.
 */
function createUncheckedGetCaller({
  serverUrl,
  routeFetch,
}: CallerDependencies): CallUncheckedGet {
  return async function callUncheckedGet(
    route,
    args,
  ): Promise<GetResponse<unknown>> {
    // The route's path takes the caller's params and query, so the resource
    // names a contract and its values, never a URL.
    const url = buildRequestUrl(serverUrl, {
      path: route.path,
      params: args.params,
      query: args.query,
    });

    // The caller gets the body as sent, or the server's refusal.
    return routeFetch.fetchUncheckedGetResponse(url, route.auth);
  };
}

export {
  type CallGet,
  type CallUncheckedGet,
  createGetCaller,
  createUncheckedGetCaller,
};
