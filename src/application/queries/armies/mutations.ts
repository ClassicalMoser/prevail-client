import type { Army } from '@classicalmoser/prevail-rules/domain';
import { useMutation, useQueryClient } from '@tanstack/solid-query';
import type { MutationOptions, UseMutationResult } from '@tanstack/solid-query';
import { useArmies } from '@application/serverPortsContext';
import { armyKeys } from '../keys';

/**
 * Start a new army: the server makes it and answers its id. Invalidates
 * `armyKeys.lists` so the armies page lists it. Called by the new-army page.
 */
function useCreateOwnedArmyMutation(): UseMutationResult<string, Error, void> {
  const armies = useArmies();
  const queryClient = useQueryClient();

  return useMutation(
    (): { mutationFn: () => Promise<string>; onSettled: () => void } => ({
      mutationFn: (): Promise<string> => armies.create(),
      onSettled: (): void => {
        queryClient.invalidateQueries({ queryKey: armyKeys.lists });
      },
    }),
  );
}

/**
 * Save an army's name, units and command cards. Invalidates `armyKeys.lists`
 * and that army's `detail(id)`, whether or not the save succeeded, so the
 * screen shows what the server holds. Called by `useArmyEditor`.
 */
function useUpdateOwnedArmyMutation(): UseMutationResult<void, Error, Army> {
  const armies = useArmies();
  const queryClient = useQueryClient();

  return useMutation(
    (): MutationOptions<void, Error, Army> => ({
      mutationFn: (army: Army): Promise<void> => {
        const { id, name, units, commandCards } = army;
        return armies.update(id, { name, units, commandCards });
      },
      onSettled: (_data, _error, army): void => {
        queryClient.invalidateQueries({ queryKey: armyKeys.lists });
        queryClient.invalidateQueries({
          queryKey: armyKeys.detail(army.id),
        });
      },
    }),
  );
}

/**
 * Archive an army so it leaves the picker. Invalidates `armyKeys.lists` and
 * that army's `detail(id)`. Called by the armies page.
 */
function useArchiveOwnedArmyMutation(): UseMutationResult<void, Error, string> {
  const armies = useArmies();
  const queryClient = useQueryClient();

  return useMutation(
    (): MutationOptions<void, Error, string> => ({
      mutationFn: (id: string): Promise<void> => armies.archive(id),
      onSettled: (_data, _error, id): void => {
        queryClient.invalidateQueries({ queryKey: armyKeys.lists });
        queryClient.invalidateQueries({ queryKey: armyKeys.detail(id) });
      },
    }),
  );
}

export {
  useCreateOwnedArmyMutation,
  useUpdateOwnedArmyMutation,
  useArchiveOwnedArmyMutation,
};
