import type {
  CreateBotVsBotGameBody,
  CreateVsBotGameBody,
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

export { useCreateBotVsBotGameMutation, useCreateVsBotGameMutation };
