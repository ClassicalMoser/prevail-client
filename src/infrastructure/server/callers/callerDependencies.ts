import type { RouteFetch } from '../http';

/** Shared deps for all verb callers — one {@link RouteFetch} instance, one base URL. */
export interface CallerDependencies {
  /** The server's base address, from `VITE_SERVER_URL`. */
  serverUrl: string;
  /** The one HTTP transport; `createServerPorts` builds it. */
  routeFetch: RouteFetch;
}
