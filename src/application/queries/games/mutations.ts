import type {
  BotVsBotStepData,
  CreateBotVsBotGameBody,
  CreateVsBotGameBody,
} from '@classicalmoser/prevail-contracts';
import { useMutation, useQueryClient } from '@tanstack/solid-query';
import type { UseMutationResult } from '@tanstack/solid-query';
import { useGames } from '@application/serverPortsContext';
import { gameKeys } from '../keys/gameKeys';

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

/**
 * One bot choice. On success the cached authoritative game becomes `step.game`,
 * which is the position after that choice. The status stays with the caller:
 * the game record does not say stuck versus still waiting.
 */
function useStepBotVsBotGameMutation(): UseMutationResult<
  BotVsBotStepData,
  Error,
  string
> {
  const games = useGames();
  const queryClient = useQueryClient();

  return useMutation(
    (): {
      mutationFn: (gameId: string) => Promise<BotVsBotStepData>;
      onSuccess: (step: BotVsBotStepData, gameId: string) => void;
    } => ({
      mutationFn: (gameId: string): Promise<BotVsBotStepData> => {
        const step = games.stepBotVsBot(gameId);
        return step;
      },
      onSuccess: (step, gameId): void => {
        queryClient.setQueryData(gameKeys.botVsBot(gameId), step.game);
      },
    }),
  );
}

export {
  useCreateBotVsBotGameMutation,
  useCreateVsBotGameMutation,
  useStepBotVsBotGameMutation,
};
