import type { CardListItem } from '@classicalmoser/prevail-contracts';
import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import type { CommandCards } from '@ports';
import { queryOptions } from '@tanstack/solid-query';
import type { QueryOptions } from '@tanstack/solid-query';
import { commandCardKeys } from '../keys';

/**
 * The key and fetch for one query, written as options a loader could share.
 * No code outside this folder calls it; the matching hook repeats the same key
 * and fetch inline.
 */
// TODO(composition): unused outside this folder, and the hook it mirrors repeats it. Settle by building the hook from it, or removing it.
function allCommandCardsQueryOptions(
  commandCards: CommandCards,
): QueryOptions<
  CardListItem[],
  Error,
  CardListItem[],
  typeof commandCardKeys.all
> {
  return queryOptions({
    queryKey: commandCardKeys.all,
    queryFn: () => commandCards.getAll(),
  });
}

/**
 * The key and fetch for one query, written as options a loader could share.
 * No code outside this folder calls it; the matching hook repeats the same key
 * and fetch inline.
 */
// TODO(composition): unused outside this folder, and the hook it mirrors repeats it. Settle by building the hook from it, or removing it.
function currentCommandCardsQueryOptions(
  commandCards: CommandCards,
): QueryOptions<
  CommandCard[],
  Error,
  CommandCard[],
  typeof commandCardKeys.current
> {
  return queryOptions({
    queryKey: commandCardKeys.current,
    queryFn: () => commandCards.getCurrent(),
  });
}

/**
 * The key and fetch for one query, written as options a loader could share.
 * No code outside this folder calls it; the matching hook repeats the same key
 * and fetch inline.
 */
// TODO(composition): unused outside this folder, and the hook it mirrors repeats it. Settle by building the hook from it, or removing it.
function commandCardByIdQueryOptions(
  commandCards: CommandCards,
  id: string,
): QueryOptions<
  CommandCard,
  Error,
  CommandCard,
  ReturnType<typeof commandCardKeys.detail>
> {
  return queryOptions({
    queryKey: commandCardKeys.detail(id),
    queryFn: () => commandCards.getById(id),
  });
}

/**
 * The key and fetch for one query, written as options a loader could share.
 * No code outside this folder calls it; the matching hook repeats the same key
 * and fetch inline.
 */
// TODO(composition): unused outside this folder, and the hook it mirrors repeats it. Settle by building the hook from it, or removing it.
function commandCardsByIdsQueryOptions(
  commandCards: CommandCards,
  ids: readonly string[],
): QueryOptions<
  CommandCard[],
  Error,
  CommandCard[],
  ReturnType<typeof commandCardKeys.byIds>
> {
  return queryOptions({
    queryKey: commandCardKeys.byIds(ids),
    queryFn: () => commandCards.getByIds(ids),
  });
}

export {
  allCommandCardsQueryOptions,
  currentCommandCardsQueryOptions,
  commandCardByIdQueryOptions,
  commandCardsByIdsQueryOptions,
};
