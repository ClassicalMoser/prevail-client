import type { CardListItem } from '@classicalmoser/prevail-contracts';
import type { UnitType } from '@classicalmoser/prevail-rules/domain';
import type { UnitCards } from '@ports';
import { queryOptions } from '@tanstack/solid-query';
import type { QueryOptions } from '@tanstack/solid-query';
import { unitCardKeys } from '../keys';

/**
 * The key and fetch for one query, written as options a loader could share.
 * No code outside this folder calls it; the matching hook repeats the same key
 * and fetch inline.
 */
// TODO(composition): unused outside this folder, and the hook it mirrors repeats it. Settle by building the hook from it, or removing it.
function allUnitCardsQueryOptions(
  unitCards: UnitCards,
): QueryOptions<
  CardListItem[],
  Error,
  CardListItem[],
  typeof unitCardKeys.all
> {
  return queryOptions({
    queryKey: unitCardKeys.all,
    queryFn: () => unitCards.getAll(),
  });
}

/**
 * The key and fetch for one query, written as options a loader could share.
 * No code outside this folder calls it; the matching hook repeats the same key
 * and fetch inline.
 */
// TODO(composition): unused outside this folder, and the hook it mirrors repeats it. Settle by building the hook from it, or removing it.
function currentUnitCardsQueryOptions(
  unitCards: UnitCards,
): QueryOptions<UnitType[], Error, UnitType[], typeof unitCardKeys.current> {
  return queryOptions({
    queryKey: unitCardKeys.current,
    queryFn: () => unitCards.getCurrent(),
  });
}

/**
 * The key and fetch for one query, written as options a loader could share.
 * No code outside this folder calls it; the matching hook repeats the same key
 * and fetch inline.
 */
// TODO(composition): unused outside this folder, and the hook it mirrors repeats it. Settle by building the hook from it, or removing it.
function unitCardByIdQueryOptions(
  unitCards: UnitCards,
  id: string,
): QueryOptions<
  UnitType,
  Error,
  UnitType,
  ReturnType<typeof unitCardKeys.detail>
> {
  return queryOptions({
    queryKey: unitCardKeys.detail(id),
    queryFn: () => unitCards.getById(id),
  });
}

/**
 * The key and fetch for one query, written as options a loader could share.
 * No code outside this folder calls it; the matching hook repeats the same key
 * and fetch inline.
 */
// TODO(composition): unused outside this folder, and the hook it mirrors repeats it. Settle by building the hook from it, or removing it.
function unitCardsByIdsQueryOptions(
  unitCards: UnitCards,
  ids: readonly string[],
): QueryOptions<
  UnitType[],
  Error,
  UnitType[],
  ReturnType<typeof unitCardKeys.byIds>
> {
  return queryOptions({
    queryKey: unitCardKeys.byIds(ids),
    queryFn: () => unitCards.getByIds(ids),
  });
}

export {
  allUnitCardsQueryOptions,
  currentUnitCardsQueryOptions,
  unitCardByIdQueryOptions,
  unitCardsByIdsQueryOptions,
};
