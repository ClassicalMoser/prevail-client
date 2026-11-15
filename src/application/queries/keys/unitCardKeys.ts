/** Hierarchical query keys for unit card queries and invalidation. */
export const unitCardKeys = {
  /** Every card of this kind, published or not, as the editor's catalog. */
  all: ['unitCards', 'list', 'all'] as const,
  /** Prefix of every list; invalidating it refreshes them all. */
  lists: ['unitCards', 'list'] as const,
  /** The current published cards, as the card browser reads them. */
  current: ['unitCards', 'list', 'current'] as const,
  /** The cards with these ids, in a stable order so the key ignores order. */
  byIds: (ids: readonly string[]) =>
    ['unitCards', 'list', 'byIds', ...[...ids].toSorted()] as const,
  // TODO(wrong): the published card and the stored draft are both cached under `detail(id)` with different data shapes (`useCommandCardByIdQuery` and `useStoredCommandCardQuery` and their unit twins). Nothing calls the ById hook yet, so it is latent. Settle by a separate `stored(id)` key.
  /** One card by id. */
  detail: (id: string) => ['unitCards', 'detail', id] as const,
};
