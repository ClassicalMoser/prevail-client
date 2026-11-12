import type { Accessor } from 'solid-js';
import type {
  GameState,
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
  UnitFacing,
  UnitInstance,
  UnitSupport,
} from '@classicalmoser/prevail-rules/domain';
import type { ChoiceListItem, SeatSelection } from '../selection';
import type { SeatSubmission } from '../session/createSeatSubmission';

interface SeatPlayActionsDeps {
  /** The choice in flight: a click on the draft stops waiting, and retry resends the last attempt. */
  submission: Pick<SeatSubmission, 'lastAttempt' | 'release' | 'dismiss'>;
  legalOptions: () => LegalPlayerChoiceOptions | undefined;
  selection: () => SeatSelection;
  setSelection: (selection: SeatSelection) => void;
  gameState: Accessor<GameState | undefined>;
  submit: (choice: PlayerChoiceEvent) => void;
}

interface SeatPlayActions {
  onCellClick: (coordinate: string) => void;
  onFacingClick: (coordinate: string, facing: UnitFacing) => void;
  onChoiceItem: (item: ChoiceListItem) => void;
  onSelectSetupUnit: (unit: UnitInstance) => void;
  onSelectIssueCommand: (index: number) => void;
  onConfirmIssueCommand: () => void;
  onDoneIssuingCommands: () => void;
  onRefuseCommit: () => void;
  onConfirmPerformRangedAttack: () => void;
  onToggleBringCommander: () => void;
  onConfirmAssignUnitSupport: () => void;
  onSelectAssignUnitSupportCard: (card: { unitSupport: UnitSupport }) => void;
  onToggleRoutCard: (cardId: string) => void;
  onChooseCardId: (cardId: string) => void;
  onUndo: () => void;
  onResetSelection: () => void;
  onRetryLastChoice: () => void;
  clearRejection: () => void;
}

export type { SeatPlayActionsDeps, SeatPlayActions };
