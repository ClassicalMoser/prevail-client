/** Hierarchical query keys for command card queries and invalidation. */
export const commandCardKeys = {
  /** Every card of this kind, published or not, as the editor's catalog. */
  all: ['commandCards', 'list', 'all'] as const,
  /** Prefix of every list; invalidating it refreshes them all. */
  lists: ['commandCards', 'list'] as const,
  /** The current published cards, as the card browser reads them. */
  current: ['commandCards', 'list', 'current'] as const,
  /** The cards with these ids, in a stable order so the key ignores order. */
  byIds: (ids: readonly string[]) =>
    ['commandCards', 'list', 'byIds', ...[...ids].toSorted()] as const,
  // TODO(wrong): the published card and the stored draft are both cached under `detail(id)` with different data shapes (`useCommandCardByIdQuery` and `useStoredCommandCardQuery` and their unit twins). Nothing calls the ById hook yet, so it is latent. Settle by a separate `stored(id)` key.
  /** One card by id. */
  detail: (id: string) => ['commandCards', 'detail', id] as const,
};
