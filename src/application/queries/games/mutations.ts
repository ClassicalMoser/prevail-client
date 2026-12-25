import type {
  CreateBotVsBotGameBody,
  CreateRoomBody,
  CreateVsBotGameBody,
  JoinedRoom,
  JoinRoomBody,
} from '@classicalmoser/prevail-contracts';
import { useMutation } from '@tanstack/solid-query';
import type { UseMutationResult } from '@tanstack/solid-query';
import { useGames } from '@application/serverPortsContext';

/**
 * Start a game against the bot and answer the new game's id. Nothing is
 * cached or invalidated: a game is not a list the client keeps. Called by the
 * play lobby, which then opens the table.
 */
function useCreateVsBotGameMutation(): UseMutationResult<
  string,
  Error,
  CreateVsBotGameBody
> {
  const games = useGames();

  return useMutation(
    (): { mutationFn: (body: CreateVsBotGameBody) => Promise<string> } => ({
      mutationFn: (body: CreateVsBotGameBody): Promise<string> => {
        const created = games.createVsBot(body);
        return created;
      },
    }),
  );
}

/**
 * Start a bot-versus-bot game and answer its id; nothing is cached. Called by
 * the play lobby, which then opens the watch page.
 */
function useCreateBotVsBotGameMutation(): UseMutationResult<
  string,
  Error,
  CreateBotVsBotGameBody
> {
  const games = useGames();

  return useMutation(
    (): {
      mutationFn: (body: CreateBotVsBotGameBody) => Promise<string>;
    } => ({
      mutationFn: (body: CreateBotVsBotGameBody): Promise<string> => {
        const created = games.createBotVsBot(body);
        return created;
      },
    }),
  );
}

/**
 * Open a room for a second player and answer its id and the side the server
 * gave the player. Nothing is cached: the player's own room is never in the
 * list of rooms they may join. Called by the play lobby, which then opens
 * that seat to wait.
 */
function useCreateRoomMutation(): UseMutationResult<
  JoinedRoom,
  Error,
  CreateRoomBody
> {
  const games = useGames();

  return useMutation(
    (): { mutationFn: (body: CreateRoomBody) => Promise<JoinedRoom> } => ({
      mutationFn: (body: CreateRoomBody): Promise<JoinedRoom> => {
        const created = games.createRoom(body);
        return created;
      },
    }),
  );
}

/** What joining a room needs: which room, and the army to bring. */
interface JoinRoomArgs {
  /** The room to join. */
  roomId: string;
  /** The army the player brings. */
  body: JoinRoomBody;
}

/**
 * Join a room with an army and answer the game's id and the side joined.
 * Called by the play lobby, which then opens that seat. A refusal (the room
 * was taken, its creator left, the army does not meet the mode) is the
 * mutation's error, in the server's words.
 */
function useJoinRoomMutation(): UseMutationResult<
  JoinedRoom,
  Error,
  JoinRoomArgs
> {
  const games = useGames();

  return useMutation(
    (): { mutationFn: (args: JoinRoomArgs) => Promise<JoinedRoom> } => ({
      mutationFn: (args: JoinRoomArgs): Promise<JoinedRoom> => {
        const joined = games.joinRoom(args.roomId, args.body);
        return joined;
      },
    }),
  );
}

export {
  type JoinRoomArgs,
  useCreateBotVsBotGameMutation,
  useCreateRoomMutation,
  useCreateVsBotGameMutation,
  useJoinRoomMutation,
};
