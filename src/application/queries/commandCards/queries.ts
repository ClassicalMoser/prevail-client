import type { CardListItem } from '@classicalmoser/prevail-contracts';
import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import type { Accessor } from 'solid-js';
import { useQuery } from '@tanstack/solid-query';
import type { UseQueryResult } from '@tanstack/solid-query';
import { recoverCommandCardDraft } from '@authoring';
import type { RecoveredCommandCardDraft } from '@authoring';
import { useCommandCards } from '@application/serverPortsContext';
import { commandCardKeys } from '../keys';

// TODO(composition): `commandCards/` and `unitCards/` hold one set of queries, mutations and options with the names changed; compared by reading each pair, the bodies differ only in port, key and type. Settle by one generic set made once per kind, as `useCardEditor` takes a `CardEditorKind`.
/**
 * Every command card in the catalog, published or not. Key:
 * `commandCardKeys.all`. Refreshed when a command card is created, saved,
 * certified or deleted. Read by the card editor to decide whether a card is
 * new, and by the card browser. `enabled` lets a page hold it.
 */
function useAllCommandCardsQuery(options?: {
  enabled?: Accessor<boolean>;
}): UseQueryResult<CardListItem[], Error> {
  const commandCards = useCommandCards();

  return useQuery(
    (): {
      queryKey: readonly ['commandCards', 'list', 'all'];
      queryFn: () => Promise<CardListItem[]>;
      enabled: boolean;
    } => ({
      queryKey: commandCardKeys.all,
      queryFn: (): Promise<CardListItem[]> => commandCards.getAll(),
      enabled: options?.enabled?.() ?? true,
    }),
  );
}

/**
 * The current published command cards, for the card browser and the army
 * editor. Key: `commandCardKeys.current`, under `lists`, so a save refreshes
 * it.
 */
function useCurrentCommandCardsQuery(): UseQueryResult<CommandCard[], Error> {
  const commandCards = useCommandCards();

  return useQuery(
    (): {
      queryKey: readonly ['commandCards', 'list', 'current'];
      queryFn: () => Promise<CommandCard[]>;
    } => ({
      queryKey: commandCardKeys.current,
      queryFn: (): Promise<CommandCard[]> => commandCards.getCurrent(),
    }),
  );
}

/**
 * One published command card by id; none is asked for while `id` is undefined.
 * Key: `commandCardKeys.detail(id)`, refreshed when that card is saved.
 */
// TODO(wrong): shares `commandCardKeys.detail(id)` with `useStoredCommandCardQuery`, which caches a different shape under it; whichever runs first fills the cache for the other. Nothing outside this folder calls this hook.
function useCommandCardByIdQuery(
  id: Accessor<string | undefined>,
  options?: { enabled?: Accessor<boolean> },
): UseQueryResult<CommandCard, Error> {
  const commandCards = useCommandCards();

  return useQuery(() => {
    const resolvedId = id();
    return {
      queryKey: commandCardKeys.detail(resolvedId ?? ''),
      queryFn: () => {
        // TODO(composition): `enabled` already keeps this from running without an id, so the throw is a second guard; settle by relying on `enabled` alone.
        if (resolvedId === undefined) {
          throw new Error('Command card id is required.');
        }

        return commandCards.getById(resolvedId);
      },
      enabled: resolvedId !== undefined && (options?.enabled?.() ?? true),
    };
  });
}

/**
 * The stored body of a command card, recovered for editing: the card, what it
 * fails, and what the server changed. Key: `commandCardKeys.detail(id)`,
 * refreshed when that card is saved. Held by `enabled` until the catalog lists
 * a version.
 */
// TODO(wrong): shares `commandCardKeys.detail(id)` with `useCommandCardByIdQuery` and caches a recovered draft there, not a card; see the mark on that hook.
function useStoredCommandCardQuery(
  id: Accessor<string | undefined>,
  options?: { enabled?: Accessor<boolean> },
): UseQueryResult<RecoveredCommandCardDraft, Error> {
  const commandCards = useCommandCards();

  return useQuery(() => {
    const resolvedId = id();
    return {
      queryKey: commandCardKeys.detail(resolvedId ?? ''),
      queryFn: async (): Promise<RecoveredCommandCardDraft> => {
        // TODO(composition): `enabled` already keeps this from running without an id, so the throw is a second guard; settle by relying on `enabled` alone.
        if (resolvedId === undefined) {
          throw new Error('Command card id is required.');
        }

        const stored = await commandCards.getStoredById(resolvedId);
        const recovered = recoverCommandCardDraft(stored, resolvedId);
        return recovered;
      },
      enabled: resolvedId !== undefined && (options?.enabled?.() ?? true),
    };
  });
}

/**
 * The command cards with these ids, with no caller yet. Key:
 * `commandCardKeys.byIds(ids)`, under `lists`. Held while the list is empty.
 */
function useCommandCardsByIdsQuery(
  ids: Accessor<readonly string[]>,
): UseQueryResult<CommandCard[], Error> {
  const commandCards = useCommandCards();

  return useQuery(
    (): {
      queryKey: readonly ['commandCards', 'list', 'byIds', ...string[]];
      queryFn: () => Promise<CommandCard[]>;
      enabled: boolean;
    } => ({
      queryKey: commandCardKeys.byIds(ids()),
      queryFn: (): Promise<CommandCard[]> => commandCards.getByIds(ids()),
      enabled: ids().length > 0,
    }),
  );
}

export {
  useAllCommandCardsQuery,
  useCurrentCommandCardsQuery,
  useCommandCardByIdQuery,
  useStoredCommandCardQuery,
  useCommandCardsByIdsQuery,
};
