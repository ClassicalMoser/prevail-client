import type { CardListItem } from '@classicalmoser/prevail-contracts';
import type { Accessor } from 'solid-js';
import { useQuery } from '@tanstack/solid-query';
import type { UseQueryResult } from '@tanstack/solid-query';
import type { CardQueryKind } from './cardQueryKind';

/**
 * Every card in the catalog, published or not. Key: `keys.all`.
 * Refreshed when a card is created, saved, certified or deleted. Read by
 * the card editor to decide whether a card is new, and by the card browser.
 * `enabled` lets a page hold it.
 */
function useAllCardsQuery<TCard, TRecovered>(
  kind: CardQueryKind<TCard, TRecovered>,
  options?: {
    enabled?: Accessor<boolean>;
  },
): UseQueryResult<CardListItem[], Error> {
  const catalog = kind.useCatalog();

  return useQuery(
    (): {
      queryKey: readonly unknown[];
      queryFn: () => Promise<CardListItem[]>;
      enabled: boolean;
    } => ({
      queryKey: kind.keys.all,
      queryFn: (): Promise<CardListItem[]> => catalog.getAll(),
      enabled: options?.enabled?.() ?? true,
    }),
  );
}

/**
 * The current published cards, for the card browser and the army editor.
 * Key: `keys.current`, under `lists`, so a save refreshes it.
 */
function useCurrentCardsQuery<TCard, TRecovered>(
  kind: CardQueryKind<TCard, TRecovered>,
): UseQueryResult<TCard[], Error> {
  const catalog = kind.useCatalog();

  return useQuery(
    (): {
      queryKey: readonly unknown[];
      queryFn: () => Promise<TCard[]>;
    } => ({
      queryKey: kind.keys.current,
      queryFn: (): Promise<TCard[]> => catalog.getCurrent(),
    }),
  );
}

/**
 * The stored body of a card, recovered for editing: the card, what it
 * fails, and what the server changed. Key: `keys.detail(id)`, refreshed
 * when that card is saved. Held by `enabled` until the catalog lists a version.
 */
function useStoredCardQuery<TCard, TRecovered>(
  kind: CardQueryKind<TCard, TRecovered>,
  id: Accessor<string | undefined>,
  options?: { enabled?: Accessor<boolean> },
): UseQueryResult<TRecovered, Error> {
  const catalog = kind.useCatalog();

  return useQuery(() => {
    const resolvedId = id();
    return {
      queryKey: kind.keys.detail(resolvedId ?? ''),
      queryFn: async (): Promise<TRecovered> => {
        // TODO(composition): `enabled` already keeps this from running without an id, so the throw is a second guard; settle by relying on `enabled` alone.
        if (resolvedId === undefined) {
          throw new Error('Card id is required.');
        }

        const stored = await catalog.getStoredById(resolvedId);
        const recovered = kind.recover(stored, resolvedId);
        return recovered;
      },
      enabled: resolvedId !== undefined && (options?.enabled?.() ?? true),
    };
  });
}

/**
 * The cards with these ids, with no caller yet. Key:
 * `keys.byIds(ids)`, under `lists`. Held while the list is empty.
 */
function useCardsByIdsQuery<TCard, TRecovered>(
  kind: CardQueryKind<TCard, TRecovered>,
  ids: Accessor<readonly string[]>,
): UseQueryResult<TCard[], Error> {
  const catalog = kind.useCatalog();

  return useQuery(
    (): {
      queryKey: readonly unknown[];
      queryFn: () => Promise<TCard[]>;
      enabled: boolean;
    } => ({
      queryKey: kind.keys.byIds(ids()),
      queryFn: (): Promise<TCard[]> => catalog.getByIds(ids()),
      enabled: ids().length > 0,
    }),
  );
}

export {
  useAllCardsQuery,
  useCurrentCardsQuery,
  useStoredCardQuery,
  useCardsByIdsQuery,
};
