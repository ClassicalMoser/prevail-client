import type { Army } from '@classicalmoser/prevail-rules/domain';

/**
 * Where the army editor's load stands, as the editor sees it at one moment:
 * which army the route names, which one the open draft was seeded from, and
 * what the owned-army query holds. Written by `useArmyEditor` from its route
 * id, its own signals and the query; read by `armyDraftLoadStep`.
 */
interface ArmyDraftLoadInputs {
  /** The army the route names; undefined when no army is open. */
  routeId: string | undefined;
  /** The army the open draft was seeded from, if any. */
  hydratedId: string | undefined;
  /** Whether the author holds a working copy. */
  hasDraft: boolean;
  /** The query is loading or refetching. */
  pending: boolean;
  /** The query's last fetch failed. */
  failed: boolean;
  /** The server's copy of the army, if the query holds one. */
  army: Army | undefined;
}

/**
 * What the editor does with its draft at that moment.
 *
 * - `idle`: no army is open; hold nothing.
 * - `wait`: another army is on its way; clear the draft and its messages.
 * - `keep`: the author's working copy stands as it is.
 * - `failed`: the army could not be loaded; say so.
 * - `missing`: the server has no such army; say so.
 * - `seed`: this army arrived for the first time; check it and make it the
 *   working copy.
 */
type ArmyDraftLoadStep =
  | { kind: 'idle' }
  | { kind: 'wait' }
  | { kind: 'keep' }
  | { kind: 'failed' }
  | { kind: 'missing' }
  | { kind: 'seed'; army: Army };

/**
 * Decide what the army editor does with its draft as the route and the
 * owned-army query change. Called by `useArmyEditor`'s loading effect, which
 * writes its signals from the answer. The rule it keeps: the server's copy
 * seeds the draft once per army, and nothing the query does afterwards takes
 * the author's edits away.
 *
 * @param inputs - The route's army, the draft's army, and the query's state
 * @returns What to do with the draft
 */
function armyDraftLoadStep(inputs: ArmyDraftLoadInputs): ArmyDraftLoadStep {
  const { routeId, hydratedId, hasDraft, pending, failed, army } = inputs;

  // No army in the route: the editor is idle and holds nothing.
  if (routeId === undefined) {
    const idle: ArmyDraftLoadStep = { kind: 'idle' };
    // The caller clears everything it holds.
    return idle;
  }

  // The draft already open is this army's, so a refetch, failed or not, is
  // the cache's business; the author's edits stand.
  const editingThisArmy = hydratedId === routeId && hasDraft;

  // The army is on its way. A background refetch of the army already open
  // leaves the author's draft alone; only a different army clears it.
  if (pending) {
    const waiting: ArmyDraftLoadStep = editingThisArmy
      ? { kind: 'keep' }
      : { kind: 'wait' };
    // The caller keeps the draft, or clears it for the army on its way.
    return waiting;
  }

  // The fetch failed. A draft of this army stands, since what the author
  // edited is theirs and the cache keeps the copy it had; only an army never
  // seeded has nothing to show.
  if (failed && !editingThisArmy) {
    const fault: ArmyDraftLoadStep = { kind: 'failed' };
    // The caller says the army could not be loaded.
    return fault;
  }

  // The server has no such army: it is archived or the link is wrong.
  if (army === undefined) {
    const missing: ArmyDraftLoadStep = { kind: 'missing' };
    // The caller says the army was not found.
    return missing;
  }

  // Keep local edits after hydrate; only re-seed when the id changes.
  if (editingThisArmy) {
    const keep: ArmyDraftLoadStep = { kind: 'keep' };
    // The caller leaves the draft as the author left it.
    return keep;
  }

  const seed: ArmyDraftLoadStep = { kind: 'seed', army };
  // The caller checks the stored army and makes it the working copy.
  return seed;
}

export { armyDraftLoadStep, type ArmyDraftLoadInputs, type ArmyDraftLoadStep };
