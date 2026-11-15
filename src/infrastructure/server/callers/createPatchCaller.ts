import type { PatchRoute } from '@classicalmoser/prevail-contracts';
import { buildRequestUrl } from '../http';
import type { BodyRouteCallArgs, PatchResponse } from '../http';
import type { CallerDependencies } from './callerDependencies';

// The shape of a PATCH call: a contract route and a JSON body.
type CallPatch = <
  TData,
  TParams extends Record<string, unknown>,
  TQuery extends Record<string, unknown>,
  TBody,
>(
  route: PatchRoute<TParams, TQuery, TBody, TData>,
  args: BodyRouteCallArgs<TParams, TQuery, TBody>,
) => Promise<PatchResponse<TData>>;

// TODO(composition): the same as `createPutCaller` but for `fetchPatchResponse` and the route type. Compared: the two files differ only in the verb and the names. One caller taking the `RouteFetch` function would settle it.
/** PATCH caller: URL assembly only; transport lives in {@link RouteFetch}. */
function createPatchCaller({
  serverUrl,
  routeFetch,
}: CallerDependencies): CallPatch {
  return async function callPatch<
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    route: PatchRoute<TParams, TQuery, TBody, TData>,
    args: BodyRouteCallArgs<TParams, TQuery, TBody>,
  ): Promise<PatchResponse<TData>> {
    // The route's path takes the caller's params and query, so the resource
    // names a contract and its values, never a URL.
    const url = buildRequestUrl(serverUrl, {
      path: route.path,
      params: args.params,
      query: args.query,
    });

    // The caller gets the route's parsed data or the server's refusal.
    return routeFetch.fetchPatchResponse(url, route, args.body);
  };
}

export { type CallPatch, createPatchCaller };
