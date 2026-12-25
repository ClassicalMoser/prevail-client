import {
  createBotVsBotGameContract,
  createRoomContract,
  createVsBotGameContract,
  getOpenRoomsContract,
  joinRoomContract,
} from '@classicalmoser/prevail-contracts';
import type {
  CreateBotVsBotGameBody,
  CreateRoomBody,
  CreateVsBotGameBody,
  JoinedRoom,
  JoinRoomBody,
  Room,
  RoomParams,
} from '@classicalmoser/prevail-contracts';
import type { Callers } from '../callers';
import type { CreatedPostResponse, GetResponse } from '../http';

/**
 * One function per prevail-contracts game route.
 * Wires the contract constants to the matching caller. Still returns HTTP envelopes.
 * Both creates are 201 with the new game id. Opening a room and joining
 * one are each 201 with the game id and the side the server gave the player.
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
  /** Open a room for a second player. */
  createRoom: (
    body: CreateRoomBody,
  ) => Promise<CreatedPostResponse<JoinedRoom>>;
  /** The rooms other players have open. */
  getOpenRooms: () => Promise<GetResponse<Room[]>>;
  /** Join a room with an army. */
  joinRoom: (
    params: RoomParams,
    body: JoinRoomBody,
  ) => Promise<CreatedPostResponse<JoinedRoom>>;
}

// Callers: `createServerPorts`, which hands the set to `createGamesAdapter`.
function createGameResources({
  callGet,
  callPost,
}: Pick<Callers, 'callGet' | 'callPost'>): GameResources {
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
    // `createRoomContract`: open a room; the answer is the room id and the
    // side the server picked (201).
    createRoom(body) {
      return callPost(createRoomContract, { params: {}, query: {}, body });
    },
    // `getOpenRoomsContract`: the rooms other players have open.
    getOpenRooms() {
      return callGet(getOpenRoomsContract, { params: {}, query: {} });
    },
    // `joinRoomContract`: join a room; the answer is the game id and the
    // side joined (201).
    joinRoom(params, body) {
      return callPost(joinRoomContract, { params, query: {}, body });
    },
  };
}

export { type GameResources, createGameResources };
