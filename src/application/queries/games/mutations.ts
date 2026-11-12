import type {
  CreateBotVsBotGameBody,
  CreateVsBotGameBody,
} from '@classicalmoser/prevail-contracts';
import { useMutation } from '@tanstack/solid-query';
import type { UseMutationResult } from '@tanstack/solid-query';
import { useGames } from '@application/serverPortsContext';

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
