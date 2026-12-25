import type {
  CreateBotVsBotGameBody,
  CreateRoomBody,
  CreateVsBotGameBody,
  JoinedRoom,
  JoinRoomBody,
  Room,
} from '@classicalmoser/prevail-contracts';
import type { Games } from '@ports';
import {
  unwrapCreatedRouteResponsePromise,
  unwrapRouteResponsePromise,
} from '../http';
import type { GameResources } from '../resources';

/** Port adapter: strips the HTTP envelope from each create. Both return the id. */
// Implements the `Games` port over the two create routes and the three room
// routes of `prevail-contracts`. A refusal is a thrown `RouteResponseError` with the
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

  // Open a room; resolves to its id, which the game keeps once it starts,
  // and the side the server picked for the player.
  const createRoom = async (body: CreateRoomBody): Promise<JoinedRoom> => {
    const created = unwrapCreatedRouteResponsePromise(
      resources.createRoom(body),
    );
    const seat = await created;

    // The caller gets the seat to wait at.
    return seat;
  };

  // The rooms other players have open now.
  const openRooms = async (): Promise<Room[]> => {
    const listed = unwrapRouteResponsePromise(resources.getOpenRooms());
    const rooms = await listed;

    // The caller gets the rooms it may join.
    return rooms;
  };

  // Join a room with an army; resolves to the game and the side joined.
  const joinRoom = async (
    roomId: string,
    body: JoinRoomBody,
  ): Promise<JoinedRoom> => {
    const joining = unwrapCreatedRouteResponsePromise(
      resources.joinRoom({ roomId }, body),
    );
    const joined = await joining;

    // The caller gets the seat to open.
    return joined;
  };

  const games: Games = {
    createVsBot,
    createBotVsBot,
    createRoom,
    openRooms,
    joinRoom,
  };

  // The caller (`createServerPorts`) gets the `Games` port.
  return games;
}
