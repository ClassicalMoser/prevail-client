import type { CardListItem } from '@classicalmoser/prevail-contracts';
import type { UnitType } from '@classicalmoser/prevail-rules/domain';
import type { Accessor } from 'solid-js';
import { useQuery } from '@tanstack/solid-query';
import type { UseQueryResult } from '@tanstack/solid-query';
import { recoverUnitCardDraft } from '@authoring';
import type { RecoveredUnitCardDraft } from '@authoring';
import { useUnitCards } from '@application/serverPortsContext';
import { unitCardKeys } from '../keys';

// TODO(composition): `commandCards/` and `unitCards/` hold one set of queries, mutations and options with the names changed; compared by reading each pair, the bodies differ only in port, key and type. Settle by one generic set made once per kind, as `useCardEditor` takes a `CardEditorKind`.
/**
 * Every unit card in the catalog, published or not. Key: `unitCardKeys.all`.
 * Refreshed when a unit card is created, saved, certified or deleted. Read by
 * the card editor to decide whether a card is new, and by the card browser.
 * `enabled` lets a page hold it.
 */
function useAllUnitCardsQuery(options?: {
  enabled?: Accessor<boolean>;
}): UseQueryResult<CardListItem[], Error> {
  const unitCards = useUnitCards();

  return useQuery(
    (): {
      queryKey: readonly ['unitCards', 'list', 'all'];
      queryFn: () => Promise<CardListItem[]>;
      enabled: boolean;
    } => ({
      queryKey: unitCardKeys.all,
      queryFn: (): Promise<CardListItem[]> => unitCards.getAll(),
      enabled: options?.enabled?.() ?? true,
    }),
  );
}

/**
 * The current published unit cards, for the card browser and the army editor.
 * Key: `unitCardKeys.current`, under `lists`, so a save refreshes it.
 */
function useCurrentUnitCardsQuery(): UseQueryResult<UnitType[], Error> {
  const unitCards = useUnitCards();

  return useQuery(
    (): {
      queryKey: readonly ['unitCards', 'list', 'current'];
      queryFn: () => Promise<UnitType[]>;
    } => ({
      queryKey: unitCardKeys.current,
      queryFn: (): Promise<UnitType[]> => unitCards.getCurrent(),
    }),
  );
}

/**
 * One published unit card by id; none is asked for while `id` is undefined.
 * Key: `unitCardKeys.detail(id)`, refreshed when that card is saved.
 */
// TODO(wrong): shares `unitCardKeys.detail(id)` with `useStoredUnitCardQuery`, which caches a different shape under it; whichever runs first fills the cache for the other. Nothing outside this folder calls this hook.
function useUnitCardByIdQuery(
  id: Accessor<string | undefined>,
  options?: { enabled?: Accessor<boolean> },
): UseQueryResult<UnitType, Error> {
  const unitCards = useUnitCards();

  return useQuery(() => {
    const resolvedId = id();
    return {
      queryKey: unitCardKeys.detail(resolvedId ?? ''),
      queryFn: () => {
        // TODO(composition): `enabled` already keeps this from running without an id, so the throw is a second guard; settle by relying on `enabled` alone.
        if (resolvedId === undefined) {
          throw new Error('Unit card id is required.');
        }

        return unitCards.getById(resolvedId);
      },
      enabled: resolvedId !== undefined && (options?.enabled?.() ?? true),
    };
  });
}

/**
 * The stored body of a unit card, recovered for editing: the card, what it
 * fails, and what the server changed. Key: `unitCardKeys.detail(id)`, refreshed
 * when that card is saved. Held by `enabled` until the catalog lists a version.
 */
// TODO(wrong): shares `unitCardKeys.detail(id)` with `useUnitCardByIdQuery` and caches a recovered draft there, not a card; see the mark on that hook.
function useStoredUnitCardQuery(
  id: Accessor<string | undefined>,
  options?: { enabled?: Accessor<boolean> },
): UseQueryResult<RecoveredUnitCardDraft, Error> {
  const unitCards = useUnitCards();

  return useQuery(() => {
    const resolvedId = id();
    return {
      queryKey: unitCardKeys.detail(resolvedId ?? ''),
      queryFn: async (): Promise<RecoveredUnitCardDraft> => {
        // TODO(composition): `enabled` already keeps this from running without an id, so the throw is a second guard; settle by relying on `enabled` alone.
        if (resolvedId === undefined) {
          throw new Error('Unit card id is required.');
        }

        const stored = await unitCards.getStoredById(resolvedId);
        const recovered = recoverUnitCardDraft(stored, resolvedId);
        return recovered;
      },
      enabled: resolvedId !== undefined && (options?.enabled?.() ?? true),
    };
  });
}

/**
 * The unit cards with these ids, with no caller yet. Key:
 * `unitCardKeys.byIds(ids)`, under `lists`. Held while the list is empty.
 */
function useUnitCardsByIdsQuery(
  ids: Accessor<readonly string[]>,
): UseQueryResult<UnitType[], Error> {
  const unitCards = useUnitCards();

  return useQuery(
    (): {
      queryKey: readonly ['unitCards', 'list', 'byIds', ...string[]];
      queryFn: () => Promise<UnitType[]>;
      enabled: boolean;
    } => ({
      queryKey: unitCardKeys.byIds(ids()),
      queryFn: (): Promise<UnitType[]> => unitCards.getByIds(ids()),
      enabled: ids().length > 0,
    }),
  );
}

export {
  useAllUnitCardsQuery,
  useCurrentUnitCardsQuery,
  useUnitCardByIdQuery,
  useStoredUnitCardQuery,
  useUnitCardsByIdsQuery,
};
