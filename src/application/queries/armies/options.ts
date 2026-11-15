import type { Army } from '@classicalmoser/prevail-rules/domain';
import type { Armies } from '@ports';
import { queryOptions } from '@tanstack/solid-query';
import type { QueryOptions } from '@tanstack/solid-query';
import { armyKeys } from '../keys';

/**
 * The key and fetch for the owned-army list, written as options a loader
 * could share. No code outside this folder calls it; `useOwnedArmiesQuery`
 * repeats the same key and fetch inline.
 */
// TODO(composition): unused outside this folder, and the hook it mirrors repeats it. Settle by building the hook from it, or removing it.
function ownedArmiesQueryOptions(
  armies: Armies,
): QueryOptions<Army[], Error, Army[], typeof armyKeys.all> {
  return queryOptions({
    queryKey: armyKeys.all,
    queryFn: () => armies.list(),
  });
}

/**
 * The key and fetch for one owned army; as above, no caller outside this
 * folder, and `useOwnedArmyByIdQuery` repeats it inline.
 */
// TODO(composition): unused outside this folder; settle as the list's options.
function ownedArmyByIdQueryOptions(
  armies: Armies,
  id: string,
): QueryOptions<Army, Error, Army, ReturnType<typeof armyKeys.detail>> {
  return queryOptions({
    queryKey: armyKeys.detail(id),
    queryFn: () => armies.getById(id),
  });
}

export { ownedArmiesQueryOptions, ownedArmyByIdQueryOptions };
