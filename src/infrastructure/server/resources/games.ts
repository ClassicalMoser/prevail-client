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
  /** Start a game against a bot. */
  createVsBotGame: (
    body: CreateVsBotGameBody,
  ) => Promise<CreatedPostResponse<string>>;
  /** Start a game between two bots, to watch. */
  createBotVsBotGame: (
    body: CreateBotVsBotGameBody,
  ) => Promise<CreatedPostResponse<string>>;
}

// Callers: `createServerPorts`, which hands the set to `createGamesAdapter`.
function createGameResources({
  callPost,
}: Pick<Callers, 'callPost'>): GameResources {
  // Each method names its contract route and returns the HTTP envelope.
  return {
    // `createVsBotGameContract`: start a game against a bot; the answer is
    // the game id (201).
    createVsBotGame(body) {
      return callPost(createVsBotGameContract, {
        params: {},
        query: {},
        body,
      });
    },
    // `createBotVsBotGameContract`: start a watch of two bots; the answer is
    // the game id (201).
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
