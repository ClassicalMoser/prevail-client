import type {
  Coordinate,
  UnitFacing,
  UnitSupport,
} from '@classicalmoser/prevail-rules/domain';

/**
 * Player intents a play view may fire.
 * Adapters call these; they do not build domain choice events.
 */
interface PlayViewIntents {
  /** A click on a board cell; the coordinate is the cell's name as text. */
  onCellClick: (coordinate: Coordinate) => void;
  /** A click on a facing arrow on a cell that offers them. */
  onFacingClick: (coordinate: Coordinate, facing: UnitFacing) => void;
  /** Submit a rail list item by presentation id. */
  onChoiceItem: (id: string) => void;
  /** Select the next placeable unit of this published type. */
  onSelectSetupUnitType: (typeId: string) => void;
  /** Pick which offered command is being filled in, by its index. */
  onSelectIssueCommand: (index: number) => void;
  /** Send the staged command order. */
  onConfirmIssueCommand: () => void;
  /** Stop issuing; remaining orders are forfeited (§4.3.3). */
  onDoneIssuingCommands: () => void;
  /** Decline the commitment offered (§8.3). */
  onRefuseCommit: () => void;
  /** Send the staged shot. */
  onConfirmPerformRangedAttack: () => void;
  /** Bring or leave the commander standing with the unit being moved. */
  onToggleBringCommander: () => void;
  /** Send the staged unit support assignment (§10.4.4). */
  onConfirmAssignUnitSupport: () => void;
  /** Make this unit-support kind the one the next unit click fills. */
  onSelectSupportCategory: (unitSupport: UnitSupport) => void;
  /**
   * Activate a hand card by id.
   * Application routes to choose / commit / rout / support.
   */
  onHandCardActivate: (cardId: string) => void;
  /** Take back the last staged pick. */
  onUndo: () => void;
  /** Drop the whole staged draft and start the choice again. */
  onResetSelection: () => void;
  /** Send again the choice a rejection or a lost socket left unanswered. */
  onRetryLastChoice: () => void;
  /** Dismiss the rejection notice. */
  clearRejection: () => void;
}

export type { PlayViewIntents };
