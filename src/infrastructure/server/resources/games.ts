import {
  createBotVsBotGameContract,
  createVsBotGameContract,
} from '@classicalmoser/prevail-contracts';
import type {
  CreateBotVsBotGameBody,
  CreateVsBotGameBody,
} from '@classicalmoser/prevail-contracts';
import type { Callers } from '../callers';
import type { CreatedPostResponse } from '../http';

/**
 * One function per prevail-contracts game route.
 * Wires the contract constants to the matching caller. Still returns HTTP envelopes.
 * Both creates are 201 with the new game id.
 */
interface GameResources {
  createVsBotGame: (
    body: CreateVsBotGameBody,
  ) => Promise<CreatedPostResponse<string>>;
  createBotVsBotGame: (
    body: CreateBotVsBotGameBody,
  ) => Promise<CreatedPostResponse<string>>;
}

function createGameResources({
  callPost,
}: Pick<Callers, 'callPost'>): GameResources {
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
  };
}

export { type GameResources, createGameResources };
