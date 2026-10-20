import type { GameForVisibility } from '@classicalmoser/prevail-rules/domain';
import { useQuery } from '@tanstack/solid-query';
import type { UseQueryResult } from '@tanstack/solid-query';
import type { Accessor } from 'solid-js';
import { useGames } from '@application/serverPortsContext';
import { gameKeys } from '../keys/gameKeys';

/**
 * The current authoritative bot-vs-bot game.
 * Refresh only. Stepping writes the next game into this same key.
 * Window focus does not refetch: a get that started earlier must not replace a step.
 */
function useBotVsBotGameQuery(
  gameId: Accessor<string>,
): UseQueryResult<GameForVisibility<'authoritative'>, Error> {
  const games = useGames();

  return useQuery(() => {
    const id = gameId();
    return {
      queryKey: gameKeys.botVsBot(id),
      queryFn: (): Promise<GameForVisibility<'authoritative'>> => {
        const game = games.getBotVsBot(id);
        return game;
      },
      enabled: id.length > 0,
      refetchOnWindowFocus: false,
    };
  });
}

export { useBotVsBotGameQuery };
