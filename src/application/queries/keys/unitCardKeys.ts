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
  /**
   * One card by id: its stored body, recovered for the editor
   * (`useStoredUnitCardQuery`). Nothing else is cached under it.
   */
  detail: (id: string) => ['unitCards', 'detail', id] as const,
};
