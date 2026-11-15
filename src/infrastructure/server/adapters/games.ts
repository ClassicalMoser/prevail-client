import type {
  CreateBotVsBotGameBody,
  CreateVsBotGameBody,
} from '@classicalmoser/prevail-contracts';
import type { Games } from '@ports';
import { unwrapCreatedRouteResponsePromise } from '../http';
import type { GameResources } from '../resources';

/** Port adapter: strips the HTTP envelope from each create. Both return the id. */
// Implements the `Games` port over the two create routes of
// `prevail-contracts`. A refusal is a thrown `RouteResponseError` with the
// server's message. Callers: `createServerPorts`, then the lobby's create-game
// mutations.
export function createGamesAdapter(resources: GameResources): Games {
  // Start a game against a bot; resolves to the new game's id.
  const createVsBot = async (body: CreateVsBotGameBody): Promise<string> => {
    const created = unwrapCreatedRouteResponsePromise(
      resources.createVsBotGame(body),
    );
    const gameId = await created;

    // The caller gets the id of the game to join.
    return gameId;
  };

  // Start a bot-vs-bot watch; resolves to the new game's id.
  const createBotVsBot = async (
    body: CreateBotVsBotGameBody,
  ): Promise<string> => {
    const created = unwrapCreatedRouteResponsePromise(
      resources.createBotVsBotGame(body),
    );
    const gameId = await created;

    // The caller gets the id of the game to watch.
    return gameId;
  };

  const games: Games = { createVsBot, createBotVsBot };

  // The caller (`createServerPorts`) gets the `Games` port.
  return games;
}
