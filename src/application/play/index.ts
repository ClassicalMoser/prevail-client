import {
  buildAssignUnitSupportSubmit,
  buildDoneIssuingSubmit,
  buildIssueCommandSubmit,
  buildPerformRangedAttackSubmit,
  canConfirmAssignUnitSupport,
  canConfirmIssueCommand,
  canConfirmPerformRangedAttack,
  choiceListItems,
  commitRefuseEvent,
  computeHighlights,
  defaultFacingForSide,
  emptySelection,
  handleCellClick,
  handleFacingClick,
  handCardsFromState,
  hasStagedUndo,
  isCommitChoiceType,
  isListChoiceType,
  issueCommandLabels,
  legalOptionsForSeat,
  formatPlayerChoiceZodIssues,
  preflightPlayerChoice,
  resetStagedSelection,
  selectAssignUnitSupportCard,
  selectIssueCommand,
  selectSetupUnit,
  selectionForOptions,
  toggleRoutDiscardCard,
  undoStagedSelection,
  unitKey,
} from './selection';
import type {
  CellHighlight,
  ChoiceListItem,
  PlayHighlights,
  SeatSelection,
} from './selection';
import {
  boardOrientationForSeat,
  initiativeScreenEdge,
} from './board/boardOrientation';
import type {
  BoardOrientation,
  InitiativeEdge,
} from './board/boardOrientation';
import {
  formatCommandLabel,
  issuedCommandsFromState,
  playCardSlotsFromState,
  remainingCommandsBySide,
} from './stateViews/playVisibility';
import type {
  IssuedCommandView,
  PlayCardSlotView,
} from './stateViews/playVisibility';
import {
  cardEconomyFromState,
  formatCardEconomyMeter,
} from './stateViews/cardEconomyFromState';
import type {
  CardEconomyView,
  SideCardEconomy,
} from './stateViews/cardEconomyFromState';
import {
  combatContextFromState,
  engagementLabelAtCoordinate,
  formatCombatEngagementLine,
  formatCommitmentStatus,
  unitLabelsAtCoordinate,
} from './stateViews/combatContextFromState';
import type {
  CombatContextView,
  CombatUnitLabel,
  CommitmentStatusView,
} from './stateViews/combatContextFromState';
import { setupUnitsByType } from './stateViews/setupUnitsByType';
import type { SetupUnitTypeGroup } from './stateViews/setupUnitsByType';
import {
  ingestFoldedGameState,
  ingestSeatSnapshot,
  subscribeRouteGame,
} from './session/gameStateIngest';
import type {
  GameStateIngestChange,
  GameStateIngestPorts,
} from './session/gameStateIngest';
import type { PlayBoardCellView } from './board/playBoardCell';
import type { CardFlight } from './board/cardFlight';
import type { MovePlayback, MovePlaybackFrame } from './board/movePlayback';
import { projectPlayBoardCells } from './board/playBoardProjection';
import { handStripControl } from './stateViews/handStripControl';
import type { HandStripControl } from './stateViews/handStripControl';
import { presentPlayChoice } from './presentChoice';
import { createSeatPlayActions } from './seatPlayActions';
import type { SeatPlayActions, SeatPlayActionsDeps } from './seatPlayActions';
import { createSeatStreamSession } from './session/seatStreamSession';
import type {
  SeatStreamSession,
  SeatStreamSessionDeps,
} from './session/seatStreamSession';
import { submitPlayerChoice } from './session/submitPlayerChoice';
import { useSeatPlaySession } from './session/useSeatPlaySession';
import type { UseSeatPlaySessionResult } from './session/useSeatPlaySession';
import {
  assignUnitSupportHint,
  boardProgressHint,
  choiceInstruction,
  commitHint,
  routDiscardHint,
  waitHint,
} from './hints';
import { formatPressureChip } from './labels/formatPressureChip';
import { connectionStatusLabel } from './labels/connectionStatusLabel';
import {
  armyDisplayName,
  armyLobbyOptionLabel,
} from './labels/armyLobbyOptionLabel';
import { lobbyArmyWarnings } from './labels/lobbyArmyWarnings';
import { hostedGameModeFromSelect } from './labels/hostedGameModeFromSelect';
import { playerSideFromSelect } from './labels/playerSideFromSelect';
import { useBotVsBotTable } from './botVsBot/useBotVsBotTable';
import type { UseBotVsBotTableResult } from './botVsBot/useBotVsBotTable';
import { cardStackAriaLabel, sideHandLabel } from './labels/playPileLabels';

export {
  buildAssignUnitSupportSubmit,
  buildDoneIssuingSubmit,
  buildIssueCommandSubmit,
  buildPerformRangedAttackSubmit,
  canConfirmAssignUnitSupport,
  canConfirmIssueCommand,
  canConfirmPerformRangedAttack,
  choiceListItems,
  commitRefuseEvent,
  computeHighlights,
  defaultFacingForSide,
  emptySelection,
  handleCellClick,
  handleFacingClick,
  handCardsFromState,
  hasStagedUndo,
  isCommitChoiceType,
  isListChoiceType,
  issueCommandLabels,
  legalOptionsForSeat,
  formatPlayerChoiceZodIssues,
  preflightPlayerChoice,
  resetStagedSelection,
  selectAssignUnitSupportCard,
  selectIssueCommand,
  selectSetupUnit,
  selectionForOptions,
  toggleRoutDiscardCard,
  undoStagedSelection,
  unitKey,
  type CellHighlight,
  type ChoiceListItem,
  type PlayHighlights,
  type SeatSelection,
  formatCommandLabel,
  issuedCommandsFromState,
  playCardSlotsFromState,
  remainingCommandsBySide,
  type IssuedCommandView,
  type PlayCardSlotView,
  cardEconomyFromState,
  formatCardEconomyMeter,
  type CardEconomyView,
  type SideCardEconomy,
  combatContextFromState,
  engagementLabelAtCoordinate,
  formatCombatEngagementLine,
  formatCommitmentStatus,
  unitLabelsAtCoordinate,
  type CombatContextView,
  type CombatUnitLabel,
  type CommitmentStatusView,
  setupUnitsByType,
  type SetupUnitTypeGroup,
  ingestFoldedGameState,
  ingestSeatSnapshot,
  subscribeRouteGame,
  type GameStateIngestChange,
  type GameStateIngestPorts,
  type CardFlight,
  type MovePlayback,
  type MovePlaybackFrame,
  type PlayBoardCellView,
  projectPlayBoardCells,
  presentPlayChoice,
  handStripControl,
  type HandStripControl,
  createSeatPlayActions,
  type SeatPlayActions,
  type SeatPlayActionsDeps,
  createSeatStreamSession,
  type SeatStreamSession,
  type SeatStreamSessionDeps,
  submitPlayerChoice,
  useSeatPlaySession,
  type UseSeatPlaySessionResult,
  assignUnitSupportHint,
  boardProgressHint,
  choiceInstruction,
  commitHint,
  routDiscardHint,
  waitHint,
  formatPressureChip,
  connectionStatusLabel,
  armyDisplayName,
  armyLobbyOptionLabel,
  lobbyArmyWarnings,
  hostedGameModeFromSelect,
  playerSideFromSelect,
  useBotVsBotTable,
  type UseBotVsBotTableResult,
  boardOrientationForSeat,
  initiativeScreenEdge,
  type BoardOrientation,
  type InitiativeEdge,
  cardStackAriaLabel,
  sideHandLabel,
};
