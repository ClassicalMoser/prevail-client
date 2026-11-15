import type { PutRoute } from '@classicalmoser/prevail-contracts';
import { buildRequestUrl } from '../http';
import type { BodyRouteCallArgs, PutResponse } from '../http';
import type { CallerDependencies } from './callerDependencies';

// The shape of a PUT call: a contract route and a JSON body.
type CallPut = <
  TData,
  TParams extends Record<string, unknown>,
  TQuery extends Record<string, unknown>,
  TBody,
>(
  route: PutRoute<TParams, TQuery, TBody, TData>,
  args: BodyRouteCallArgs<TParams, TQuery, TBody>,
) => Promise<PutResponse<TData>>;

// TODO(composition): the same as `createPatchCaller`; see the mark there.
/** PUT caller: URL assembly only; transport lives in {@link RouteFetch}. */
function createPutCaller({
  serverUrl,
  routeFetch,
}: CallerDependencies): CallPut {
  return async function callPut<
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    route: PutRoute<TParams, TQuery, TBody, TData>,
    args: BodyRouteCallArgs<TParams, TQuery, TBody>,
  ): Promise<PutResponse<TData>> {
    // The route's path takes the caller's params and query, so the resource
    // names a contract and its values, never a URL.
    const url = buildRequestUrl(serverUrl, {
      path: route.path,
      params: args.params,
      query: args.query,
    });

    // The caller gets the route's parsed data or the server's refusal.
    return routeFetch.fetchPutResponse(url, route, args.body);
  };
}

export { type CallPut, createPutCaller };
