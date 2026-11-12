import type { UnitFacing } from '@classicalmoser/prevail-rules/domain';

/**
 * Player intents a play view may fire.
 * Adapters call these; they do not build domain choice events.
 */
interface PlayViewIntents {
  onCellClick: (coordinate: string) => void;
  onFacingClick: (coordinate: string, facing: UnitFacing) => void;
  /** Submit a rail list item by presentation id. */
  onChoiceItem: (id: string) => void;
  /** Select the next placeable unit of this published type. */
  onSelectSetupUnitType: (typeId: string) => void;
  onSelectIssueCommand: (index: number) => void;
  onConfirmIssueCommand: () => void;
  onDoneIssuingCommands: () => void;
  onRefuseCommit: () => void;
  onConfirmPerformRangedAttack: () => void;
  /** Bring or leave the commander standing with the unit being moved. */
  onToggleBringCommander: () => void;
  onConfirmAssignUnitSupport: () => void;
  /** Make this unit-support kind the one the next unit click fills. */
  onSelectSupportCategory: (id: string) => void;
  /**
   * Activate a hand card by id.
   * Application routes to choose / commit / rout / support.
   */
  onHandCardActivate: (cardId: string) => void;
  onUndo: () => void;
  onResetSelection: () => void;
  onRetryLastChoice: () => void;
  clearRejection: () => void;
}

export type { PlayViewIntents };
