import {
  getBoardSpace,
  findMeleeResolutionState,
  hasEngagedUnits,
  hasSingleUnit,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Board,
  Commitment,
  Coordinate,
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';

/**
 * Where one seat stands on committing a card to a melee (§8): not yet asked,
 * declined, or committed with a card the other seat can see. Written by
 * `commitmentStatus`, read by the combat panel through `formatCommitmentStatus`.
 */
type CommitmentStatusView =
  | { kind: 'pending' }
  | { kind: 'declined' }
  | { kind: 'completed'; cardLabel: string };

/** A unit standing in a space, named for the rail; no identity beyond its name and owner. */
interface CombatUnitLabel {
  /** The unit type's printed name. */
  name: string;
  /** The side that owns it, so the panel can colour or order the pair. */
  playerSide: PlayerSide;
}

/**
 * The melee being fought now (§4.4), as the combat panel and action bar show it.
 * Written by `combatContextFromState`, read by `cardTableMemo` and the panel.
 */
interface CombatContextView {
  /** Only melee is a combat context today; a shot is not shown here. */
  kind: 'melee';
  /** The engaged space the fight is in. */
  location: Coordinate;
  /** The units in that space: two for an engagement (§6.1.1). */
  units: CombatUnitLabel[];
  /** What white has done about committing a card to this melee. */
  whiteCommitment: CommitmentStatusView;
  /** What black has done about committing a card to this melee. */
  blackCommitment: CommitmentStatusView;
}

/**
 * A rules commitment in the words a player is told: a commitment is always
 * optional and may be declined (§8.3), so there are three states to show.
 */
const commitmentStatus = (commitment: Commitment): CommitmentStatusView => {
  // The seat has not yet been asked, so the panel says it is pending.
  if (commitment.commitmentType === 'pending') {
    return { kind: 'pending' };
  }
  // The seat chose to keep its hand intact (§8.3); the panel says so.
  if (commitment.commitmentType === 'declined') {
    return { kind: 'declined' };
  }
  // A completed commitment always carries the real card. Opponent chooseCard
  // events are the ones projected as 'hidden'; commits stay public.
  // The committed card is named so both players see what was lent to the fight.
  return { kind: 'completed', cardLabel: commitment.card.name };
};

/**
 * Labels for units occupying a board space (single or engaged pair).
 * An absent board answers an empty list. A coordinate off the board throws,
 * since callers pass a melee location or a placed unit's space.
 * Read by `combatContextFromState`, `commitSubjectFromState` and the melee
 * choice list, so one engagement is named the same way everywhere.
 */
function unitLabelsAtCoordinate(
  board: Board | undefined,
  coordinate: Coordinate,
): CombatUnitLabel[] {
  // No board has arrived, so nobody can be named.
  if (board === undefined) {
    return [];
  }
  // The coordinate is a melee location or a placed unit's space, so it is on
  // the board; getBoardSpace throws for one that is not, and that is a fault.
  const presence = getBoardSpace(board, coordinate).unitPresence;

  // A lone unit: one name. The caller gets just that unit.
  if (hasSingleUnit(presence)) {
    const single: CombatUnitLabel[] = [
      {
        name: presence.unit.unitType.name,
        playerSide: presence.unit.playerSide,
      },
    ];
    return single;
  }

  // An engagement holds two units in one space (§6.1.1); the caller gets both,
  // the engaging unit first and the defender second.
  if (hasEngagedUnits(presence)) {
    const engaged: CombatUnitLabel[] = [
      {
        name: presence.primaryUnit.unitType.name,
        playerSide: presence.primaryUnit.playerSide,
      },
      {
        name: presence.secondaryUnit.unitType.name,
        playerSide: presence.secondaryUnit.playerSide,
      },
    ];
    return engaged;
  }
  // An empty space: nobody stands there to name.
  // (the caller gets an empty list)
  const none: CombatUnitLabel[] = [];
  return none;
}

/**
 * The text of one choice in the list of engagements to resolve: first player
 * picks the order of melees (§4.4.2), so each is named by who fights where.
 * Answers a plain "Resolve <space>" when the board or the space holds nobody.
 * Read by `itemsForMeleeResolution`.
 */
// TODO(composition): this, `formatCombatEngagementLine` and the melee case of `commitSubjectText` each word the same engagement ("A vs B at X", "A vs B (X)", "A against B") by hand. Compared by reading all three; settle by one shared engagement phrase with the differing joiner as a parameter.
function engagementLabelAtCoordinate(
  board: Board | undefined,
  coordinate: Coordinate,
): string {
  const units = unitLabelsAtCoordinate(board, coordinate);

  // No unit can be named, so the choice still says which space it resolves.
  if (units.length === 0) {
    return `Resolve ${coordinate}`;
  }

  // One unit alone: the choice names it and where it stands.
  if (units.length === 1) {
    return `${units[0].name} at ${coordinate}`;
  }

  // An engaged pair (§6.1.1): the choice names both fighters and the space.
  // units[1] exists here because the list has at least two entries, and the
  // rules cap a space at two units.
  return `${units[0].name} vs ${units[1].name} (${coordinate})`;
}

/**
 * Active melee resolution context for the rail (location, units, commitments).
 * Undefined outside resolveMelee, including when no game state has arrived.
 * Read by `cardTableMemo` for the combat panel and the action bar.
 */
function combatContextFromState(
  state?: GameState,
): CombatContextView | undefined {
  // Nothing ingested yet, so there is no engagement to describe.
  if (state === undefined) {
    return undefined;
  }
  // No melee is under way outside Phase 4, or between one melee and the next.
  const melee = findMeleeResolutionState(state);
  if (melee === undefined) {
    return undefined;
  }
  // Slots are named for initiative order, not colour.
  // The first player acts first in every phase (§4.1.5), so the panel needs
  // them re-keyed by side.
  const whiteFirst = state.currentInitiative === 'white';
  const whiteCommitment = whiteFirst
    ? melee.firstPlayerCommitment
    : melee.secondPlayerCommitment;
  const blackCommitment = whiteFirst
    ? melee.secondPlayerCommitment
    : melee.firstPlayerCommitment;
  const context: CombatContextView = {
    kind: 'melee',
    location: melee.location,
    units: unitLabelsAtCoordinate(state.boardState, melee.location),
    whiteCommitment: commitmentStatus(whiteCommitment),
    blackCommitment: commitmentStatus(blackCommitment),
  };
  // The caller gets the fight's space, who is in it, and what each side has
  // done about committing a card.
  return context;
}

/**
 * The one line that names the melee now being fought, for the action bar and
 * the combat panel heading. Never throws: a view with no units still says
 * where the melee is.
 */
function formatCombatEngagementLine(context: CombatContextView): string {
  const units = context.units;

  // Two fighters (§6.1.1): both are named so the player knows which melee.
  if (units.length >= 2) {
    return `${units[0].name} vs ${units[1].name} at ${context.location}`;
  }

  // One name only: say who and where.
  if (units.length === 1) {
    return `${units[0].name} at ${context.location}`;
  }

  // No names were found: the line still places the melee.
  return `Melee at ${context.location}`;
}

/**
 * A commitment status as the combat panel's cell text.
 */
function formatCommitmentStatus(status: CommitmentStatusView): string {
  // Not yet asked: the cell shows the seat still owes an answer.
  if (status.kind === 'pending') {
    return 'Pending';
  }

  // The seat chose not to lend a card (§8.3).
  if (status.kind === 'declined') {
    return 'Declined';
  }

  // The committed card's name, so both players see what was lent.
  return status.cardLabel;
}

export {
  type CommitmentStatusView,
  type CombatUnitLabel,
  type CombatContextView,
  unitLabelsAtCoordinate,
  engagementLabelAtCoordinate,
  combatContextFromState,
  formatCombatEngagementLine,
  formatCommitmentStatus,
};
