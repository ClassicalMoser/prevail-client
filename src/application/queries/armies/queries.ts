import type { Army } from '@classicalmoser/prevail-rules/domain';
import type { Accessor } from 'solid-js';
import { useQuery } from '@tanstack/solid-query';
import type { UseQueryResult } from '@tanstack/solid-query';
import { useArmies } from '@application/serverPortsContext';
import { armyKeys } from '../keys';

/**
 * The player's own armies, for the armies page and the play lobby. Key:
 * `armyKeys.all`, under `lists`, so creating, saving or archiving an army
 * fetches it again.
 */
function useOwnedArmiesQuery(): UseQueryResult<Army[], Error> {
  const armies = useArmies();

  return useQuery(
    (): {
      queryKey: readonly ['armies', 'list', 'owned'];
      queryFn: () => Promise<Army[]>;
    } => ({
      queryKey: armyKeys.all,
      queryFn: (): Promise<Army[]> => armies.list(),
    }),
  );
}

/**
 * One owned army, for the army editor; none is asked for while `id` is
 * undefined. Key: `armyKeys.detail(id)`, refreshed when that army is saved or
 * archived. The editor copies it into its own draft once.
 */
function useOwnedArmyByIdQuery(
  id: Accessor<string | undefined>,
  options?: { enabled?: Accessor<boolean> },
): UseQueryResult<Army, Error> {
  const armies = useArmies();

  return useQuery(() => {
    const resolvedId = id();
    return {
      queryKey: armyKeys.detail(resolvedId ?? ''),
      queryFn: () => {
        // TODO(composition): `enabled` already keeps this from running without an id, so the throw is a second guard; settle by relying on `enabled` alone.
        if (resolvedId === undefined) {
          throw new Error('Army id is required.');
        }

        return armies.getById(resolvedId);
      },
      enabled: resolvedId !== undefined && (options?.enabled?.() ?? true),
    };
  });
}

export { useOwnedArmiesQuery, useOwnedArmyByIdQuery };
