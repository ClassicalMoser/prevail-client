import type { AccessTokenGetter, ServerPorts } from '@ports';
import {
  createArmiesAdapter,
  createCardCatalogAdapter,
  createGameBotVsBotAdapter,
  createGameSeatAdapter,
  createGamesAdapter,
} from './adapters';
import { createCallers } from './callers';
import { createRouteFetch } from './http';
import {
  commandCardRoutes,
  createArmyResources,
  createCardResources,
  createGameResources,
  unitCardRoutes,
} from './resources';

// The server's address for HTTP, from the Vite environment; the local dev
// server when none is set.
const SERVER_URL = import.meta.env.VITE_SERVER_URL ?? 'http://localhost:7412';

// The server's address for the two sockets: `VITE_WS_URL`, else the HTTP
// address with its scheme turned to `ws`.
const WS_URL =
  import.meta.env.VITE_WS_URL ?? SERVER_URL.replace(/^http/iu, 'ws');

/**
 * Composition root for outbound server access.
 *
 * Stack (outside → in):
 * 1. **Ports** (`@ports`) — plain domain types; errors throw {@link RouteResponseError}
 * 2. **Adapters** — unwrap HTTP envelopes into port shapes
 * 3. **Resources** — map each prevail-contracts route to a caller invocation
 * 4. **Callers** — build request URLs from contract paths/args
 * 5. **RouteFetch** — `fetch`, auth headers, response parsing/validation
 *
 * Seat WebSocket uses {@link createGameSeatAdapter} with `access_token` query auth.
 */
export function createServerPorts(
  getAccessToken: AccessTokenGetter,
): ServerPorts {
  // The one transport. It asks the auth port for a token only for routes that
  // need a session.
  const routeFetch = createRouteFetch(getAccessToken);
  const callers = createCallers(SERVER_URL, routeFetch);
  // Resources map each contract route to a call; one set per area.
  const armyResources = createArmyResources(callers);
  const gameResources = createGameResources(callers);
  // The two kinds of card are one set of calls over each kind's routes.
  const commandCardResources = createCardResources(commandCardRoutes, callers);
  const unitCardResources = createCardResources(unitCardRoutes, callers);

  // The caller (composition) gets the six ports. The two socket ports take the
  // WebSocket address and ask `getAccessToken` through the seat's connect.
  return {
    armies: createArmiesAdapter(armyResources),
    games: createGamesAdapter(gameResources),
    gameSeat: createGameSeatAdapter(WS_URL),
    gameBotVsBot: createGameBotVsBotAdapter(WS_URL),
    commandCards: createCardCatalogAdapter(commandCardResources),
    unitCards: createCardCatalogAdapter(unitCardResources),
  };
}
