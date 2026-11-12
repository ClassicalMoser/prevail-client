import type {
  Command,
  Coordinate,
  UnitInstance,
  UnitSupport,
  UnitWithPlacement,
} from '@classicalmoser/prevail-rules/domain';

export type SeatSelection =
  | { kind: 'idle' }
  | {
      kind: 'setup';
      selectedUnit: UnitInstance | undefined;
      placements: UnitWithPlacement[];
      /** After all units are placed, click a unit cell to stack the commander. */
      awaitingCommander: boolean;
      commanderCoordinate: Coordinate | undefined;
    }
  | {
      kind: 'moveUnit';
      /** Whether the commander in the unit's space rides along (§4.3.10). */
      bringCommander: boolean;
    }
  | {
      kind: 'issueCommand';
      command: Command | undefined;
      /** Units size: toggled picks. Lines size: start–end segment once end is chosen. */
      selected: UnitWithPlacement[];
      /** Lines size: chosen line start before end. */
      lineStart: UnitWithPlacement | undefined;
      legalUnitCoordinates: Coordinate[];
    }
  | {
      kind: 'performRangedAttack';
      attacker: UnitWithPlacement | undefined;
      target: UnitWithPlacement | undefined;
      supporters: UnitWithPlacement[];
      legalUnitCoordinates: Coordinate[];
    }
  | {
      kind: 'routDiscard';
      selectedCardIds: string[];
    }
  | {
      kind: 'assignUnitSupport';
      /** Summed hand category currently receiving unit toggles. */
      activeSupport: UnitSupport | undefined;
      /** Per-category covered units (omit empty on submit). */
      assignments: { unitSupport: UnitSupport; units: UnitInstance[] }[];
    };
