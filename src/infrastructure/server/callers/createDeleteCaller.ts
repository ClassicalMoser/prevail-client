import type { DeleteRoute } from '@classicalmoser/prevail-contracts';
import { buildRequestUrl } from '../http';
import type { ErrorResponse, RouteCallArgs } from '../http';
import type { CallerDependencies } from './callerDependencies';

// The shape of a DELETE call: a contract route and its params and query. The
// answer is an `ErrorResponse`, or `undefined` for success.
type CallDelete = <
  TParams extends Record<string, unknown>,
  TQuery extends Record<string, unknown>,
>(
  route: DeleteRoute<TParams, TQuery>,
  args: RouteCallArgs<TParams, TQuery>,
) => Promise<ErrorResponse | undefined>;

/** DELETE caller: URL assembly only; transport lives in {@link RouteFetch}. */
function createDeleteCaller({
  serverUrl,
  routeFetch,
}: CallerDependencies): CallDelete {
  return async function callDelete<
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
  >(
    route: DeleteRoute<TParams, TQuery>,
    args: RouteCallArgs<TParams, TQuery>,
  ): Promise<ErrorResponse | undefined> {
    // The route's path takes the caller's params and query, so the resource
    // names a contract and its values, never a URL.
    const url = buildRequestUrl(serverUrl, {
      path: route.path,
      params: args.params,
      query: args.query,
    });

    // The caller gets the server's refusal, or nothing when it was deleted.
    return routeFetch.fetchDeleteResponse(url, route);
  };
}

export { type CallDelete, createDeleteCaller };
