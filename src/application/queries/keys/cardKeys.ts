/**
 * Hierarchical query keys for one kind of card, under its own root, so a unit
 * card's list and a command card's never share a key.
 */
interface CardKeys {
  /** Every card of this kind, published or not, as the editor's catalog. */
  all: readonly [string, 'list', 'all'];
  /** Prefix of every list; invalidating it refreshes them all. */
  lists: readonly [string, 'list'];
  /** The current published cards, as the card browser reads them. */
  current: readonly [string, 'list', 'current'];
  /** The cards with these ids, in a stable order so the key ignores order. */
  byIds: (
    ids: readonly string[],
  ) => readonly [string, 'list', 'byIds', ...string[]];
  /**
   * One card's stored body, as the editor recovers it; refreshed when that card
   * is saved.
   */
  detail: (id: string) => readonly [string, 'detail', string];
}

/**
 * The keys for the cards under `root`. Built once per kind: `unitCardKeys` and
 * `commandCardKeys`.
 *
 * @param root - The kind's key root, `'unitCards'` or `'commandCards'`
 * @returns The kind's keys
 */
function cardKeys(root: string): CardKeys {
  const keys: CardKeys = {
    all: [root, 'list', 'all'],
    lists: [root, 'list'],
    current: [root, 'list', 'current'],
    byIds: (ids) => [root, 'list', 'byIds', ...[...ids].toSorted()],
    detail: (id) => [root, 'detail', id],
  };
  return keys;
}

/** Hierarchical query keys for unit card queries and invalidation. */
const unitCardKeys = cardKeys('unitCards');

/** Hierarchical query keys for command card queries and invalidation. */
const commandCardKeys = cardKeys('commandCards');

export { type CardKeys, commandCardKeys, unitCardKeys };
