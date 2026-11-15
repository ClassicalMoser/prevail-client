/** Substitute `:param` segments in a prevail-contracts route path. */
function buildPath(template: string, params: Record<string, unknown>): string {
  return Object.entries(params).reduce(
    (path, [key, value]) =>
      path.replace(`:${key}`, encodeURIComponent(String(value))),
    template,
  );
}

// Only `buildRequestUrl` calls it. A route's query values are optional, so an
// undefined one is left off the URL rather than sent as the word "undefined".
function buildQueryString(query: Record<string, unknown>): string {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) {
      searchParams.set(key, String(value));
    }
  }

  const qs = searchParams.toString();

  // The caller gets "?a=1&b=2", or nothing when no query value was given.
  return qs.length > 0 ? `?${qs}` : '';
}

// Called by each verb caller, with a route from `prevail-contracts` and its
// params and query. Does not throw: a `:param` the route lacks is left in the
// path as written.
/** Compose the absolute URL callers hand to {@link RouteFetch}. */
export function buildRequestUrl(
  serverUrl: string,
  route: {
    path: string;
    params: Record<string, unknown>;
    query: Record<string, unknown>;
  },
): string {
  // The route's `:id`-style segments take the caller's values, escaped so an
  // id cannot add a path segment.
  const path = buildPath(route.path, route.params);

  // The caller gets the full address: server, path and query, with no double
  // slash where the server URL ends in one.
  return `${serverUrl.replace(/\/$/u, '')}${path}${buildQueryString(route.query)}`;
}
