import type {
  MediaContentType,
  MediaPayload,
  MediaPostRoute,
} from '@classicalmoser/prevail-contracts';
import { buildRequestUrl } from '../http';
import type { BodyRouteCallArgs, MediaPostResponse } from '../http';
import type { CallerDependencies } from './callerDependencies';

// The shape of a POST that returns a file: a contract route and a JSON body.
type CallMediaPost = <
  TContentType extends MediaContentType,
  TParams extends Record<string, unknown>,
  TQuery extends Record<string, unknown>,
  TBody,
>(
  route: MediaPostRoute<TParams, TQuery, TBody, TContentType>,
  args: BodyRouteCallArgs<TParams, TQuery, TBody>,
) => Promise<MediaPostResponse<MediaPayload<TContentType>>>;

/** Media POST caller: JSON body in, typed binary/text payload out. */
function createMediaPostCaller({
  serverUrl,
  routeFetch,
}: CallerDependencies): CallMediaPost {
  return async function callMediaPost<
    TContentType extends MediaContentType,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    route: MediaPostRoute<TParams, TQuery, TBody, TContentType>,
    args: BodyRouteCallArgs<TParams, TQuery, TBody>,
  ): Promise<MediaPostResponse<MediaPayload<TContentType>>> {
    // The route's path takes the caller's params and query, so the resource
    // names a contract and its values, never a URL.
    const url = buildRequestUrl(serverUrl, {
      path: route.path,
      params: args.params,
      query: args.query,
    });

    // The caller gets the file as text or bytes, or the server's refusal.
    return routeFetch.fetchMediaPostResponse(url, route, args.body);
  };
}

export { type CallMediaPost, createMediaPostCaller };
