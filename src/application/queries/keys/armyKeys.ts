/** Hierarchical query keys for owned army queries and invalidation. */
// Written here once; read by the army queries and invalidated by the army
// mutations. `lists` is the prefix every list shares, so one invalidation
// refreshes the owned list; `detail(id)` names one army.
export const armyKeys = {
  /** The owned-army list, as the armies page reads it. */
  all: ['armies', 'list', 'owned'] as const,
  /** Prefix of every army list; invalidating it refreshes them all. */
  lists: ['armies', 'list'] as const,
  /** One army by id, as the army editor reads it. */
  detail: (id: string) => ['armies', 'detail', id] as const,
};
