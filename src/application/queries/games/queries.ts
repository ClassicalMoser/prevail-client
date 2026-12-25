import type { Room } from '@classicalmoser/prevail-contracts';
import type { Accessor } from 'solid-js';
import { useQuery } from '@tanstack/solid-query';
import type { UseQueryResult } from '@tanstack/solid-query';
import { useGames } from '@application/serverPortsContext';
import { roomKeys } from '../keys';

/**
 * How often the lobby asks again for the open rooms, in milliseconds. A room
 * is open only while its creator waits, so the list goes stale in seconds;
 * the server has no push for it.
 */
const OPEN_ROOMS_REFETCH_MS = 5000;

/**
 * The rooms other players have open, for the play lobby. Asked for only while
 * `enabled` answers true (the lobby's player-vs-player folio is open), and
 * asked again every five seconds while it is. Key: `roomKeys.open`.
 */
function useOpenRoomsQuery(
  enabled: Accessor<boolean>,
): UseQueryResult<Room[], Error> {
  const games = useGames();

  return useQuery(
    (): {
      queryKey: readonly ['rooms', 'list', 'open'];
      queryFn: () => Promise<Room[]>;
      enabled: boolean;
      refetchInterval: number;
    } => ({
      queryKey: roomKeys.open,
      queryFn: (): Promise<Room[]> => games.openRooms(),
      enabled: enabled(),
      refetchInterval: OPEN_ROOMS_REFETCH_MS,
    }),
  );
}

export { useOpenRoomsQuery };
