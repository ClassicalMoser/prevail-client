import type { GetRoute, RouteAuth } from '@classicalmoser/prevail-contracts';
import { buildRequestUrl } from '../http';
import type { GetResponse, RouteCallArgs } from '../http';
import type { CallerDependencies } from './callerDependencies';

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
    const url = buildRequestUrl(serverUrl, {
      path: route.path,
      params: args.params,
      query: args.query,
    });

    return routeFetch.fetchGetResponse(url, route);
  };
}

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
    const url = buildRequestUrl(serverUrl, {
      path: route.path,
      params: args.params,
      query: args.query,
    });

    return routeFetch.fetchUncheckedGetResponse(url, route.auth);
  };
}

export {
  type CallGet,
  type CallUncheckedGet,
  createGetCaller,
  createUncheckedGetCaller,
};
