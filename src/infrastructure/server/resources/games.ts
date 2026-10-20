import {
  createBotVsBotGameContract,
  createVsBotGameContract,
  getBotVsBotGameContract,
  stepBotVsBotGameContract,
} from '@classicalmoser/prevail-contracts';
import type {
  BotVsBotStepData,
  CreateBotVsBotGameBody,
  CreateVsBotGameBody,
  GameWsParams,
} from '@classicalmoser/prevail-contracts';
import type { GameForVisibility } from '@classicalmoser/prevail-rules/domain';
import type { Callers } from '../callers';
import type { CreatedPostResponse, GetResponse, PostResponse } from '../http';

/**
 * One function per prevail-contracts game route.
 * Wires the contract constants to the matching caller. Still returns HTTP envelopes.
 * Bot-vs-bot create is 201 with the whole game. Get and step are 200.
 */
interface GameResources {
  createVsBotGame: (
    body: CreateVsBotGameBody,
  ) => Promise<CreatedPostResponse<string>>;
  createBotVsBotGame: (
    body: CreateBotVsBotGameBody,
  ) => Promise<CreatedPostResponse<GameForVisibility<'authoritative'>>>;
  getBotVsBotGame: (
    params: GameWsParams,
  ) => Promise<GetResponse<GameForVisibility<'authoritative'>>>;
  stepBotVsBotGame: (
    params: GameWsParams,
  ) => Promise<PostResponse<BotVsBotStepData>>;
}

function createGameResources({
  callGet,
  callPost,
}: Pick<Callers, 'callGet' | 'callPost'>): GameResources {
  return {
    createVsBotGame(body) {
      return callPost(createVsBotGameContract, {
        params: {},
        query: {},
        body,
      });
    },
    createBotVsBotGame(body) {
      return callPost(createBotVsBotGameContract, {
        params: {},
        query: {},
        body,
      });
    },
    getBotVsBotGame(params) {
      return callGet(getBotVsBotGameContract, { params, query: {} });
    },
    // Empty body: the game id is the path. One call plays one choice.
    stepBotVsBotGame(params) {
      return callPost(stepBotVsBotGameContract, {
        params,
        query: {},
        body: {},
      });
    },
  };
}

export { type GameResources, createGameResources };
