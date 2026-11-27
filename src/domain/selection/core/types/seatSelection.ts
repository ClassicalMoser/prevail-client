import type {
  Command,
  Coordinate,
  UnitInstance,
  UnitSupport,
  UnitSupportAssignment,
  UnitWithPlacement,
} from '@classicalmoser/prevail-rules/domain';

/**
 * The seat's staged draft of the choice it owes: what the player has picked so
 * far, short of the one event that completes it. One variant per choice that
 * needs staging. `selectionForOptions` makes one, the `handle*Click` and
 * `toggle*` functions advance it, and `undoStagedSelection` takes a stage back.
 * Held by the seat's selection signal; derived choices (commit, retreat) hold
 * none and sit at `idle`.
 */
export type SeatSelection =
  /**
   * Nothing staged: no choice is owed, or the choice is a single click or
   * button.
   */
  | { kind: 'idle' }
  | {
      kind: 'setup';
      /**
       * The unit the next click places; `undefined` once every unit is placed.
       */
      selectedUnit: UnitInstance | undefined;
      /** The units set down so far, each with its cell and facing. */
      unitPlacements: UnitWithPlacement[];
      /** After all units are placed, click a unit cell to stack the commander. */
      awaitingCommander: boolean;
      /** The cell chosen for the commander. */
      // TODO(misleading): always `undefined` in this layer; the commander's cell goes straight into the submit by `handleSetupCellClick`. Settle by reading who else writes it, then drop the member or stage it.
      commanderCoordinate: Coordinate | undefined;
    }
  | {
      /**
       * The unit and its path were named by earlier choices; only the ride is
       * staged.
       */
      kind: 'moveUnit';
      /** Whether the commander in the unit's space rides along (§4.3.10). */
      moveCommander: boolean;
    }
  | {
      kind: 'issueCommands';
      /** The command on the card in play, which the whole draft spends (§4.3.1). */
      command: Command;
      /** A units command: the units picked so far, in the order picked. */
      units: UnitWithPlacement[];
      /** A lines command: each line picked so far, every unit of it in rank order. */
      lines: UnitWithPlacement[][];
      /** A lines command: the first end of the line being picked, before its other end. */
      lineStart: UnitWithPlacement | undefined;
    }
  | {
      kind: 'performRangedAttack';
      /** The shooter, named by an earlier choice. */
      shooter: UnitWithPlacement | undefined;
      /** The enemy unit aimed at, once picked (§4.3.11 step 3). */
      targetUnit: UnitWithPlacement | undefined;
      /**
       * Units that add their shots to this attack (§7.3.4); each one picked
       * spends its own shot.
       */
      supportingUnits: UnitWithPlacement[];
    }
  | {
      kind: 'routDiscard';
      /**
       * Hand cards picked to pay a rout's Morale (§9.3.2); the choice is sent
       * when the count is reached.
       */
      selectedCardIds: string[];
    }
  | {
      kind: 'assignUnitSupport';
      /** Summed hand category currently receiving unit toggles. */
      activeSupport: UnitSupport | undefined;
      /**
       * Each unit given a place, with the support it fills, in the order
       * placed; sent as it stands (§10.4.4).
       */
      assignments: UnitSupportAssignment[];
    };
