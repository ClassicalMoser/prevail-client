import type {
  BotVsBotStepData,
  CreateBotVsBotGameBody,
  CreateVsBotGameBody,
} from '@classicalmoser/prevail-contracts';
import type { GameForVisibility } from '@classicalmoser/prevail-rules/domain';
import type { Games } from '@ports';
import {
  unwrapCreatedRouteResponsePromise,
  unwrapRouteResponsePromise,
} from '../http';
import type { GameResources } from '../resources';

/**
 * Port adapter: strips HTTP envelopes.
 * Vs-bot create already returns an id. Bot-vs-bot create returns the game,
 * and the port keeps `id` so both creates navigate the same way.
 * Get and step unwrap the 200 body unchanged.
 */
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
    const game = await created;
    const gameId = game.id;
    return gameId;
  };

  const getBotVsBot = async (
    gameId: string,
  ): Promise<GameForVisibility<'authoritative'>> => {
    const response = unwrapRouteResponsePromise(
      resources.getBotVsBotGame({ gameId }),
    );
    const game = await response;
    return game;
  };

  const stepBotVsBot = async (gameId: string): Promise<BotVsBotStepData> => {
    const response = unwrapRouteResponsePromise(
      resources.stepBotVsBotGame({ gameId }),
    );
    const step = await response;
    return step;
  };

  const games: Games = {
    createVsBot,
    createBotVsBot,
    getBotVsBot,
    stepBotVsBot,
  };
  return games;
}
