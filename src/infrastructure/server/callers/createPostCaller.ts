import type {
  CreatedPostRoute,
  PostRoute,
} from '@classicalmoser/prevail-contracts';
import { buildRequestUrl } from '../http';
import type {
  BodyRouteCallArgs,
  CreatedPostResponse,
  PostResponse,
} from '../http';
import type { CallerDependencies } from './callerDependencies';

// TODO(composition): the overloads below are two assertions of one type and STYLE allows an overload only where one signature cannot say the return. The return does depend on the route's `successStatus`, which is why they exist; a route type that carries its response type would let one signature do. The 200 and 201 branches are also what `parseRouteEnvelope200` and `201` repeat. The shape of a POST call: 200-route in, `PostResponse` out; 201-route in, `CreatedPostResponse` out.
interface CallPost {
  <
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    route: PostRoute<TParams, TQuery, TBody, TData>,
    args: BodyRouteCallArgs<TParams, TQuery, TBody>,
  ): Promise<PostResponse<TData>>;
  <
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    route: CreatedPostRoute<TParams, TQuery, TBody, TData>,
    args: BodyRouteCallArgs<TParams, TQuery, TBody>,
  ): Promise<CreatedPostResponse<TData>>;
}

/** POST caller: picks 200 vs 201 fetch based on contract `successStatus`. */
function createPostCaller({
  serverUrl,
  routeFetch,
}: CallerDependencies): CallPost {
  async function callPost<
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    route: PostRoute<TParams, TQuery, TBody, TData>,
    args: BodyRouteCallArgs<TParams, TQuery, TBody>,
  ): Promise<PostResponse<TData>>;

  async function callPost<
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    route: CreatedPostRoute<TParams, TQuery, TBody, TData>,
    args: BodyRouteCallArgs<TParams, TQuery, TBody>,
  ): Promise<CreatedPostResponse<TData>>;

  async function callPost<
    TData,
    TParams extends Record<string, unknown>,
    TQuery extends Record<string, unknown>,
    TBody,
  >(
    route:
      | PostRoute<TParams, TQuery, TBody, TData>
      | CreatedPostRoute<TParams, TQuery, TBody, TData>,
    args: BodyRouteCallArgs<TParams, TQuery, TBody>,
  ): Promise<PostResponse<TData> | CreatedPostResponse<TData>> {
    // The route's path takes the caller's params and query, so the resource
    // names a contract and its values, never a URL.
    const url = buildRequestUrl(serverUrl, {
      path: route.path,
      params: args.params,
      query: args.query,
    });

    // The contract says which status the route answers, so the matching parse
    // (201 Created, or 200) is used.
    if (route.successStatus === 201) {
      // The caller gets the created record's data or the server's refusal.
      return routeFetch.fetchCreatedPostResponse(url, route, args.body);
    }

    // The caller gets the route's parsed data or the server's refusal.
    return routeFetch.fetchPostResponse(url, route, args.body);
  }

  return callPost;
}

export { type CallPost, createPostCaller };
