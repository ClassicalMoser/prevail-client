/**
 * Argument bags passed from resources into verb-specific callers.
 * Mirrors prevail-contracts route param/query/body slots.
 */
// Built by each resource function; read by the verb callers, which hand them
// to `buildRequestUrl`.
interface RouteCallArgs<
  P extends Record<string, unknown>,
  Q extends Record<string, unknown>,
> {
  /** Values for the route's `:param` path segments. */
  params: P;
  /** Values for the route's query string. */
  query: Q;
}

/** The same, plus the JSON body of a route that sends one. */
type BodyRouteCallArgs<
  P extends Record<string, unknown>,
  Q extends Record<string, unknown>,
  B,
> = RouteCallArgs<P, Q> & { body: B };

export type { BodyRouteCallArgs, RouteCallArgs };
