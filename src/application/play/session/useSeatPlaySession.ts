import type {
  FailValidationResult,
  GameModeName,
  PlayerChoiceEvent,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import { useAuth } from '@application/authContext';
import { useCore } from '@application/coreContext';
import { useGameSeat } from '@application/serverPortsContext';
import type {
  GameSeatConnectionStatus,
  PlayChoicePresentation,
  PlayHandCardView,
  PlayRemainingCommandsView,
  PlaySetupUnitGroup,
  PlayViewIntents,
} from '@ports';
import type { PlayBoardCellView } from '../board/playBoardCell';
import { createMemo, createSignal } from 'solid-js';
import type { Accessor } from 'solid-js';
import type { CardEconomyView } from '../stateViews/cardEconomyFromState';
import type { CardFlight } from '../board/cardFlight';
import type { MovePlayback } from '../board/movePlayback';
import type { CombatContextView } from '../stateViews/combatContextFromState';
import type {
  IssuedCommandView,
  PlayCardSlotsView,
} from '../stateViews/playVisibility';
import { createSeatPlayActions } from '../seatPlayActions';
import { bindSeatSelection } from './seatSelectionSync';
import { activateHandCard } from './activateHandCard';
import { supportKind } from '../selection/phases/support/supportKind';
import { watchSeatStream } from './watchSeatStream';
import { legalOptionsForSeat, resetStagedSelection } from '../selection';
import type { SeatSelection } from '../selection';
import { submitPlayerChoice } from './submitPlayerChoice';
import { createSeatPlayViewMemos } from '../viewMemos/createSeatPlayViewMemos';

type UseSeatPlaySessionResult = {
  connectionStatus: Accessor<GameSeatConnectionStatus>;
  choiceRejectedMessage: Accessor<string | undefined>;
  /** A server fault: the stream sent something this client cannot read. */
  streamFaultMessage: Accessor<string | undefined>;
  choicePending: Accessor<boolean>;
  canRetry: Accessor<boolean>;
  canUndo: Accessor<boolean>;
  choicePresentation: Accessor<PlayChoicePresentation | undefined>;
  boardCells: Accessor<Readonly<Partial<Record<string, PlayBoardCellView>>>>;
  setupUnitGroups: Accessor<PlaySetupUnitGroup[]>;
  showSetupStrip: Accessor<boolean>;
  handCards: Accessor<PlayHandCardView[]>;
  remainingCommandsView: Accessor<PlayRemainingCommandsView>;
  waitHint: Accessor<string | undefined>;
  pressure: Accessor<string | undefined>;
  playCardSlots: Accessor<PlayCardSlotsView>;
  issuedCommands: Accessor<IssuedCommandView[]>;
  cardEconomy: Accessor<CardEconomyView>;
  combatContext: Accessor<CombatContextView | undefined>;
  selection: Accessor<SeatSelection>;
  /** Cards about to fly between hand, in-play, and discard. Each event sets a fresh list. */
  cardFlights: Accessor<CardFlight[]>;
  /** A move to replay on the board: the token slides and turns, then clears. */
  movePlayback: Accessor<MovePlayback | undefined>;
  /** The board finished (or gave up) the replay. */
  onMovePlaybackDone: () => void;
  /** Inspect a unit's move range without selecting it. */
  onMovePreview: (coordinate: string) => void;
  onMovePreviewEnd: () => void;
} & PlayViewIntents;

/**
 * Solid wire-up for one seat.
 * Signals live here. The stream, the view memos, and the selection actions
 * are built beside this hook. The returned accessors are what the play page reads.
 * Public surface matches `@ports/play` presentation plus the intent callbacks.
 */
function useSeatPlaySession(
  gameId: Accessor<string>,
  side: Accessor<PlayerSide>,
): UseSeatPlaySessionResult {
  const core = useCore();
  const gameSeat = useGameSeat();
  const auth = useAuth();

  const ingestPorts = {
    setSubscribedGame: core.setSubscribedGame,
    ingest: core.ingestGameState,
  };

  const [connectionStatus, setConnectionStatus] =
    createSignal<GameSeatConnectionStatus>('connecting');
  const [choiceRejected, setChoiceRejected] = createSignal<
    FailValidationResult | undefined
  >();
  const [streamFault, setStreamFault] = createSignal<string | undefined>();
  const [choicePending, setChoicePending] = createSignal(false);
  const [movePlayback, setMovePlayback] = createSignal<
    MovePlayback | undefined
  >();
  const [cardFlights, setCardFlights] = createSignal<CardFlight[]>([]);
  const [lastAttempt, setLastAttempt] = createSignal<
    PlayerChoiceEvent | undefined
  >();
  const [selection, setSelection] = createSignal<SeatSelection>(
    resetStagedSelection(),
  );
  const [movePreviewCoordinate, setMovePreviewCoordinate] = createSignal<
    string | undefined
  >();
  const [sendChoice, setSendChoice] = createSignal<
    ((choice: PlayerChoiceEvent) => boolean) | undefined
  >();
  // A seat snapshot carries no mode; 'mini' stands until the route supplies one.
  const [gameMode] = createSignal<GameModeName>('mini');

  // Legal options come from the rules snapshot for this side. The hook does not compute them.
  const legalOptions = createMemo(() =>
    legalOptionsForSeat(core.game.state(), side()),
  );

  // Drop a staged draft when the options it belonged to are gone.
  bindSeatSelection({
    legalOptions,
    selection,
    setSelection,
    readGameState: () => core.game.state(),
    setChoicePending,
    setChoiceRejected,
    setLastAttempt,
  });

  // Socket lifetime follows game id and side. Token refresh does not reconnect.
  watchSeatStream({
    gameId,
    side,
    gameMode,
    getAccessToken: auth.getAccessToken,
    connect: (connectArgs) => gameSeat.connect(connectArgs),
    readGameState: () => core.game.state(),
    ingestPorts,
    setConnectionStatus,
    setChoiceRejected,
    setStreamFault,
    setMovePlayback,
    setCardFlights,
    setChoicePending,
    setLastAttempt,
    setSendChoice,
  });

  const submit = (choice: PlayerChoiceEvent): void => {
    submitPlayerChoice(
      {
        choicePending,
        sendChoice,
        setChoicePending,
        setLastAttempt,
        setChoiceRejected,
      },
      choice,
    );
  };

  // Intents turn a click into the next SeatSelection, or into a player-choice event.
  const actions = createSeatPlayActions({
    choicePending,
    setChoicePending,
    setChoiceRejected,
    legalOptions,
    selection,
    setSelection,
    readGameState: () => core.game.state(),
    lastAttempt,
    submit,
  });

  // Derived views. The board, hand, and rail read these. They do not rebuild them.
  const view = createSeatPlayViewMemos({
    legalOptions,
    selection,
    choicePending,
    choiceRejected,
    lastAttempt,
    side,
    movePlayback,
    readGameState: () => core.game.state(),
    board: core.game.board,
    phaseSummary: core.game.phaseSummary,
    outcome: core.game.outcome,
    routedCount: () => core.game.routedUnits()?.length ?? 0,
    lostCommanders: () => core.game.lostCommanders() ?? [],
    movePreviewCoordinate,
  });

  // List buttons carry an id. The event they submit stays on the internal item.
  const onChoiceItem = (id: string): void => {
    const item = view.choiceItemsInternal().find((entry) => entry.id === id);
    if (item !== undefined) {
      actions.onChoiceItem(item);
    }
  };

  const onSelectSetupUnitType = (typeId: string): void => {
    const pick = view.setupUnitPicks().get(typeId);
    if (pick !== undefined) {
      actions.onSelectSetupUnit(pick);
    }
  };

  // A rail category button names its kind by id; the options hold the support.
  const onSelectSupportCategory = (id: string): void => {
    const options = legalOptions();
    if (options?.choiceType !== 'assignUnitSupport') {
      return;
    }
    const category = options.assignUnitSupport.categories.find(
      (entry) => supportKind(entry.unitSupport) === id,
    );
    if (category !== undefined) {
      actions.onSelectAssignUnitSupportCard({
        unitSupport: category.unitSupport,
      });
    }
  };

  const onHandCardActivate = (cardId: string): void => {
    activateHandCard({
      cardId,
      options: legalOptions(),
      state: core.game.state(),
      side: side(),
      onToggleRoutCard: actions.onToggleRoutCard,
      onSelectAssignUnitSupportCard: actions.onSelectAssignUnitSupportCard,
      onChooseCardId: actions.onChooseCardId,
    });
  };

  return {
    connectionStatus,
    choiceRejectedMessage: view.choiceRejectedMessage,
    streamFaultMessage: streamFault,
    choicePending,
    canRetry: view.canRetry,
    canUndo: view.canUndo,
    choicePresentation: view.choicePresentation,
    boardCells: view.boardCells,
    setupUnitGroups: view.setupUnitGroups,
    showSetupStrip: view.showSetupStrip,
    handCards: view.handCards,
    remainingCommandsView: view.remainingCommandsView,
    waitHint: view.waitHint,
    pressure: view.pressure,
    playCardSlots: view.playCardSlots,
    issuedCommands: view.issuedCommands,
    cardEconomy: view.cardEconomy,
    combatContext: view.combatContext,
    selection,
    movePlayback,
    cardFlights,
    onMovePlaybackDone: () => {
      setMovePlayback(undefined);
    },
    onCellClick: actions.onCellClick,
    onMovePreview: setMovePreviewCoordinate,
    onMovePreviewEnd: () => {
      setMovePreviewCoordinate(undefined);
    },
    onFacingClick: actions.onFacingClick,
    onChoiceItem,
    onSelectSetupUnitType,
    onSelectIssueCommand: actions.onSelectIssueCommand,
    onConfirmIssueCommand: actions.onConfirmIssueCommand,
    onDoneIssuingCommands: actions.onDoneIssuingCommands,
    onRefuseCommit: actions.onRefuseCommit,
    onConfirmPerformRangedAttack: actions.onConfirmPerformRangedAttack,
    onToggleBringCommander: actions.onToggleBringCommander,
    onConfirmAssignUnitSupport: actions.onConfirmAssignUnitSupport,
    onSelectSupportCategory,
    onHandCardActivate,
    onUndo: actions.onUndo,
    onResetSelection: actions.onResetSelection,
    onRetryLastChoice: actions.onRetryLastChoice,
    clearRejection: actions.clearRejection,
  };
}

export {
  type PlayBoardCellView,
  type UseSeatPlaySessionResult,
  useSeatPlaySession,
};
