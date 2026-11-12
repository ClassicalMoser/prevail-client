import type {
  CreateBotVsBotGameBody,
  CreateVsBotGameBody,
} from '@classicalmoser/prevail-contracts';
import type { Games } from '@ports';
import { unwrapCreatedRouteResponsePromise } from '../http';
import type { GameResources } from '../resources';

/** Port adapter: strips the HTTP envelope from each create. Both return the id. */
export function createGamesAdapter(resources: GameResources): Games {
  const createVsBot = async (body: CreateVsBotGameBody): Promise<string> => {
    const created = unwrapCreatedRouteResponsePromise(
      resources.createVsBotGame(body),
    );
    const gameId = await created;
    return gameId;
  };

  const createBotVsBot = async (
    body: CreateBotVsBotGameBody,
  ): Promise<string> => {
    const created = unwrapCreatedRouteResponsePromise(
      resources.createBotVsBotGame(body),
    );
    const gameId = await created;
    return gameId;
  };

  const games: Games = { createVsBot, createBotVsBot };
  return games;
}
